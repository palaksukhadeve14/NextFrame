/**
 * Safe, idempotent migration for the action-plan rules.
 *
 *   node scripts/migrateActionPlans.js
 *
 * What it does (nothing is ever deleted):
 *   1. Reports the current state of the action-plan collection and its indexes.
 *   2. Backfills `source` for records saved before the field existed. A plan is
 *      classified as `ai` only when it points at a reflection session that
 *      really exists; everything else stays `student`.
 *   3. Normalises the retired `pending` task status to `active`.
 *   4. Creates the unique partial index that allows at most one AI plan per
 *      student and experience (skipped, with an explanation, if duplicates
 *      would make it fail).
 *   5. Rebuilds the ActionPlanQuota counters from the real plan counts so the
 *      "max two plans" rule starts from accurate numbers.
 */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });

const mongoose = require("mongoose");
const {
  ActionPlanQuota,
  MAX_PLANS_PER_EXPERIENCE,
  quotaId,
} = require("../models/ActionPlanQuota");

const INDEX_NAME = "one_ai_plan_per_experience";

const summarise = (rows) =>
  rows.length === 0
    ? "none"
    : rows.map((row) => `${row._id ?? "(missing)"}=${row.n}`).join(", ");

async function main() {
  await mongoose.connect(process.env.MONGODB_URI, { dbName: "nextframe" });

  const db = mongoose.connection.db;
  const plans = db.collection("actionplans");
  const sessions = db.collection("planningsessions");

  console.log("=== before ===");
  console.log("action plans:", await plans.countDocuments());
  console.log(
    "by source:",
    summarise(
      await plans.aggregate([{ $group: { _id: "$source", n: { $sum: 1 } } }]).toArray()
    )
  );
  console.log("indexes:", (await plans.indexes()).map((i) => i.name).join(", "));

  // 1. Backfill source -------------------------------------------------------
  const missingSource = await plans.find({ source: { $exists: false } }).toArray();
  let classifiedAi = 0;
  let classifiedStudent = 0;

  for (const plan of missingSource) {
    let source = "student";

    if (plan.planningSessionId) {
      const session = await sessions.findOne({ _id: plan.planningSessionId });
      if (session) source = "ai";
    }

    await plans.updateOne({ _id: plan._id }, { $set: { source } });

    if (source === "ai") classifiedAi += 1;
    else classifiedStudent += 1;
  }

  console.log(
    `\nsource backfill: ${missingSource.length} record(s) - ${classifiedAi} ai, ${classifiedStudent} student`
  );

  // 2. Retired task status ---------------------------------------------------
  const pendingTasks = await plans.updateMany(
    { "tasks.status": "pending" },
    { $set: { "tasks.$[task].status": "active" } },
    { arrayFilters: [{ "task.status": "pending" }] }
  );
  console.log("task status 'pending' -> 'active':", pendingTasks.modifiedCount, "record(s)");

  // 3. One AI plan per experience -------------------------------------------
  const existingIndex = (await plans.indexes()).find((index) => index.name === INDEX_NAME);

  if (existingIndex) {
    console.log(`index "${INDEX_NAME}" already present, left untouched`);
  } else {
    const duplicateAiPlans = await plans
      .aggregate([
        { $match: { source: "ai" } },
        {
          $group: {
            _id: { userId: "$userId", experienceId: "$experienceId" },
            n: { $sum: 1 },
          },
        },
        { $match: { n: { $gt: 1 } } },
      ])
      .toArray();

    if (duplicateAiPlans.length > 0) {
      console.log(
        `index "${INDEX_NAME}" NOT created: ${duplicateAiPlans.length} user/experience pair(s) already have more than one AI plan. Resolve them by hand first:`,
        JSON.stringify(duplicateAiPlans)
      );
    } else {
      await plans.createIndex(
        { userId: 1, experienceId: 1 },
        {
          unique: true,
          name: INDEX_NAME,
          partialFilterExpression: { source: "ai" },
        }
      );
      console.log(`index "${INDEX_NAME}" created`);
    }
  }

  // 4. Rebuild the plan-slot counters ---------------------------------------
  const counts = await plans
    .aggregate([
      {
        $group: {
          _id: { userId: "$userId", experienceId: "$experienceId" },
          total: { $sum: 1 },
        },
      },
    ])
    .toArray();

  for (const row of counts) {
    await ActionPlanQuota.updateOne(
      { _id: quotaId(row._id.userId, row._id.experienceId) },
      {
        $set: {
          total: row.total,
          userId: row._id.userId,
          experienceId: row._id.experienceId,
        },
      },
      { upsert: true }
    );
  }

  console.log(`plan-slot counters rebuilt: ${counts.length} pair(s)`);

  const overLimit = counts.filter((row) => row.total > MAX_PLANS_PER_EXPERIENCE);
  if (overLimit.length > 0) {
    console.log(
      `WARNING: ${overLimit.length} user/experience pair(s) already exceed ${MAX_PLANS_PER_EXPERIENCE} plans. Nothing was deleted - review them manually:`,
      JSON.stringify(overLimit)
    );
  }

  console.log("\n=== after ===");
  console.log(
    "by source:",
    summarise(
      await plans.aggregate([{ $group: { _id: "$source", n: { $sum: 1 } } }]).toArray()
    )
  );
  console.log("indexes:", (await plans.indexes()).map((i) => i.name).join(", "));
  console.log("action plans:", await plans.countDocuments(), "(unchanged, nothing deleted)");

  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error("MIGRATION FAILED:", error);
  process.exitCode = 1;
  await mongoose.disconnect().catch(() => {});
});
