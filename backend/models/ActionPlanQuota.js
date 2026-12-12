const mongoose = require("mongoose");

/**
 * Business rules for saved action plans (per student, per experience):
 *   - at most TWO saved plans in total
 *   - at most ONE of them may be AI generated
 *
 * The one-AI rule is enforced by a unique partial index on ActionPlan.
 * The total-two rule cannot be a unique index, so it is enforced by this
 * counter document: every create reserves a slot with an atomic `$inc`
 * guarded by `total: { $lt: 2 }`, which no amount of concurrency can bypass.
 */
const MAX_PLANS_PER_EXPERIENCE = 2;
const MAX_AI_PLANS_PER_EXPERIENCE = 1;

const quotaId = (userId, experienceId) => `${userId}:${experienceId}`;

const actionPlanQuotaSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    experienceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Experience",
      required: true,
    },

    total: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const ActionPlanQuota = mongoose.model("ActionPlanQuota", actionPlanQuotaSchema);

module.exports = {
  ActionPlanQuota,
  MAX_PLANS_PER_EXPERIENCE,
  MAX_AI_PLANS_PER_EXPERIENCE,
  quotaId,
};
