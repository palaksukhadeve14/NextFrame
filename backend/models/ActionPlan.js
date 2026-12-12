
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },

  status: {
  type: String,
  enum: ["active", "completed"],
  default: "active",
},

  completedAt: {
    type: Date,
    default: null,
  },
});

const actionPlanSchema = new mongoose.Schema(
  {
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

    // Legacy: the reflection session that produced this plan, when it came
    // from the retired reflection interview. Kept so existing records keep
    // their reference; new plans leave it null.
    planningSessionId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    source: {
      type: String,
      enum: ["ai", "student"],
      required: true,
    },

    status: {
      type: String,
      enum: ["pending_review", "active", "rejected", "completed"],
      default: function () {
        return this.source === "student" ? "active" : "pending_review";
      },
    },

    tasks: {
      type: [taskSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Rule: a student may have at most ONE AI-generated plan per experience.
// The total-of-two rule is enforced by the ActionPlanQuota counter.
// Note: there is deliberately no unique index on userId + experienceId alone,
// because two plans may reference the same experience.
actionPlanSchema.index(
  { userId: 1, experienceId: 1 },
  {
    unique: true,
    name: "one_ai_plan_per_experience",
    partialFilterExpression: { source: "ai" },
  }
);

module.exports = mongoose.model("ActionPlan", actionPlanSchema);
