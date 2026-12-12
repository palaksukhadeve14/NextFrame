const ActionPlan = require("../models/ActionPlan");
const {
  ActionPlanQuota,
  MAX_PLANS_PER_EXPERIENCE,
  MAX_AI_PLANS_PER_EXPERIENCE,
  quotaId,
} = require("../models/ActionPlanQuota");

/** Raised when a student cannot save another plan for an experience. */
class PlanLimitError extends Error {
  constructor(message) {
    super(message);
    this.name = "PlanLimitError";
  }
}

const limitMessage = (total) =>
  total >= MAX_PLANS_PER_EXPERIENCE
    ? `This experience already has ${MAX_PLANS_PER_EXPERIENCE} action plans, which is the maximum. Open one of your existing plans to keep tracking progress.`
    : "You already have an AI-powered action plan for this experience.";

/**
 * Atomically reserve one of the two plan slots for a user + experience pair.
 * The guarded `$inc` is a single-document update, so concurrent requests are
 * serialised by MongoDB and cannot both take the last slot. A duplicate-key
 * error means the document exists but is already at the limit.
 */
async function reserveSlot(userId, experienceId) {
  const id = quotaId(userId, experienceId);

  try {
    const quota = await ActionPlanQuota.findOneAndUpdate(
      { _id: id, total: { $lt: MAX_PLANS_PER_EXPERIENCE } },
      { $inc: { total: 1 }, $setOnInsert: { userId, experienceId } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    if (!quota) {
      throw new PlanLimitError(limitMessage(MAX_PLANS_PER_EXPERIENCE));
    }

    return quota;
  } catch (error) {
    if (error instanceof PlanLimitError) throw error;
    // Upserting against an existing quota document at the limit collides on _id.
    if (error?.code === 11000) {
      throw new PlanLimitError(limitMessage(MAX_PLANS_PER_EXPERIENCE));
    }
    throw error;
  }
}

/** Give a reserved slot back when the plan was never saved. */
async function releaseSlot(userId, experienceId) {
  await ActionPlanQuota.updateOne(
    { _id: quotaId(userId, experienceId), total: { $gt: 0 } },
    { $inc: { total: -1 } }
  ).catch((error) => {
    console.error("Release action plan slot error:", error.message);
  });
}

/**
 * Create a plan while enforcing both business rules.
 * Nothing is ever overwritten: every call inserts a brand new document.
 */
async function createActionPlanWithLimits({
  userId,
  experienceId,
  title,
  tasks,
  source,
  planningSessionId = null,
}) {
  const existing = await ActionPlan.countDocuments({ userId, experienceId });

  if (existing >= MAX_PLANS_PER_EXPERIENCE) {
    throw new PlanLimitError(limitMessage(existing));
  }

  if (source === "ai") {
    const existingAiPlan = await ActionPlan.exists({
      userId,
      experienceId,
      source: "ai",
    });

    if (existingAiPlan) {
      throw new PlanLimitError(limitMessage(existing));
    }
  }

  await reserveSlot(userId, experienceId);

  try {
    return await ActionPlan.create({
      userId,
      experienceId,
      title,
      source,
      status: "active",
      planningSessionId,
      tasks,
    });
  } catch (error) {
    await releaseSlot(userId, experienceId);

    // The unique partial index is the last line of defence for the one-AI rule.
    if (error?.code === 11000) {
      throw new PlanLimitError(limitMessage(existing));
    }

    throw error;
  }
}

/** Number of plan slots still available for this user + experience. */
async function remainingSlots(userId, experienceId) {
  const used = await ActionPlan.countDocuments({ userId, experienceId });
  return Math.max(MAX_PLANS_PER_EXPERIENCE - used, 0);
}

module.exports = {
  PlanLimitError,
  MAX_PLANS_PER_EXPERIENCE,
  MAX_AI_PLANS_PER_EXPERIENCE,
  createActionPlanWithLimits,
  remainingSlots,
};
