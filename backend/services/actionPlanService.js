
const ActionPlan = require("../models/ActionPlan");
const {
  ActionPlanQuota,
  MAX_PLANS_PER_EXPERIENCE,
  MAX_AI_PLANS_PER_EXPERIENCE,
  quotaId,
} = require("../models/ActionPlanQuota");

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

async function reserveSlot(userId, experienceId) {
  const id = quotaId(userId, experienceId);

  // Ensure the quota document exists before attempting to reserve a slot.
  try {
    await ActionPlanQuota.updateOne(
      { _id: id },
      {
        $setOnInsert: {
          userId,
          experienceId,
          total: 0,
        },
      },
      {
        upsert: true,
        setDefaultsOnInsert: true,
      }
    );
  } catch (error) {
    // Another concurrent request may have created the same quota document.
    if (error?.code !== 11000) {
      throw error;
    }
  }

  // Atomically reserve a slot without upserting.
  const quota = await ActionPlanQuota.findOneAndUpdate(
    {
      _id: id,
      total: { $lt: MAX_PLANS_PER_EXPERIENCE },
    },
    {
      $inc: { total: 1 },
    },
    {
      returnDocument: "after",
    }
  );

  if (!quota) {
    throw new PlanLimitError(
      limitMessage(MAX_PLANS_PER_EXPERIENCE)
    );
  }

  return quota;
}

async function releaseSlot(userId, experienceId) {
  await ActionPlanQuota.updateOne(
    {
      _id: quotaId(userId, experienceId),
      total: { $gt: 0 },
    },
    {
      $inc: { total: -1 },
    }
  ).catch((error) => {
    console.error("Release action plan slot error:", error.message);
  });
}

async function createActionPlanWithLimits({
  userId,
  experienceId,
  title,
  tasks,
  source,
  planningSessionId = null,
}) {
  const existing = await ActionPlan.countDocuments({
    userId,
    experienceId,
  });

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

    // The unique partial index protects the one-AI-plan rule.
    if (error?.code === 11000) {
      throw new PlanLimitError(limitMessage(existing));
    }

    throw error;
  }
}

async function remainingSlots(userId, experienceId) {
  const used = await ActionPlan.countDocuments({
    userId,
    experienceId,
  });

  return Math.max(MAX_PLANS_PER_EXPERIENCE - used, 0);
}

module.exports = {
  PlanLimitError,
  MAX_PLANS_PER_EXPERIENCE,
  MAX_AI_PLANS_PER_EXPERIENCE,
  createActionPlanWithLimits,
  remainingSlots,
};
