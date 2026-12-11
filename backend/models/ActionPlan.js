
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },

  status: {
    type: String,
    enum: ["pending", "completed"],
    default: "pending",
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

    planningSessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PlanningSession",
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

actionPlanSchema.virtual("progress").get(function () {
  if (this.tasks.length === 0) return 0;

  const completedTasks = this.tasks.filter(
    (task) => task.status === "completed"
  ).length;

  return Math.round(
    (completedTasks / this.tasks.length) * 100
  );
});

module.exports = mongoose.model("ActionPlan", actionPlanSchema);
