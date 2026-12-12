
const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
    trim: true,
  },
  answer: {
    type: String,
    trim: true,
    default: "",
  },
  options: {
    type: [String],
    default: [],
  },
  allowCustomAnswer: {
    type: Boolean,
    default: true,
  },
});

const planningSessionSchema = new mongoose.Schema(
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
    questions: {
      type: [questionSchema],
      default: [],
      validate: {
        validator: (questions) => questions.length <= 4,
        message: "A reflection can contain at most 4 questions.",
      },
    },
    status: {
      type: String,
      enum: [
        "in_progress",
        "ready_to_plan",
        "completed",
        "abandoned",
      ],
      default: "in_progress",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("PlanningSession", planningSessionSchema);
