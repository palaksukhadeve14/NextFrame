const User = require("../models/User");
const Experience = require("../models/Experience");
const ActionPlan = require("../models/ActionPlan");

const {
  advancePlanConversation,
  MAX_PLAN_QUESTIONS,
} = require("../services/geminiService");
const {
  createActionPlanWithLimits,
  PlanLimitError,
  MAX_PLANS_PER_EXPERIENCE,
} = require("../services/actionPlanService");

async function getCurrentUser(req) {
  return User.findOne({ firebaseUid: req.user.uid });
}

async function getOwnedExperience(user, experienceId) {
  return Experience.findOne({
    _id: experienceId,
    userId: user._id,
  });
}

const planLimitMessage = (count) =>
  `This experience already has ${count} action plans, which is the maximum of ${MAX_PLANS_PER_EXPERIENCE}. Open one of your existing plans to keep tracking progress.`;

const MAX_ANSWER_LENGTH = 1000;

/** Validate the answered questions the client sends back. Returns null when invalid. */
function readAnswers(value) {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > MAX_PLAN_QUESTIONS) return null;

  const answers = [];

  for (const item of value) {
    const question =
      typeof item?.question === "string" ? item.question.trim() : "";
    const answer =
      typeof item?.answer === "string" ? item.answer.trim() : "";

    if (!question || !answer || answer.length > MAX_ANSWER_LENGTH) {
      return null;
    }

    answers.push({ question, answer });
  }

  return answers;
}

const planConversation = async (req, res) => {
  try {
    const user = await getCurrentUser(req);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found.",
      });
    }

    const experience = await getOwnedExperience(
      user,
      req.params.experienceId
    );

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: "Experience not found.",
      });
    }

    const answers = readAnswers(req.body?.answers);

    if (!answers) {
      return res.status(400).json({
        success: false,
        message: `Send up to ${MAX_PLAN_QUESTIONS} answered questions, each with a question and an answer.`,
      });
    }

    const [savedCount, existingAiPlan] = await Promise.all([
      ActionPlan.countDocuments({
        userId: user._id,
        experienceId: experience._id,
      }),
      ActionPlan.findOne({
        userId: user._id,
        experienceId: experience._id,
        source: "ai",
      }).select("_id"),
    ]);

    if (existingAiPlan) {
      return res.status(409).json({
        success: false,
        message:
          "You've already created an AI-powered action plan for this experience.",
        actionPlanId: existingAiPlan._id,
      });
    }

    if (savedCount >= MAX_PLANS_PER_EXPERIENCE) {
      return res.status(409).json({
        success: false,
        message: planLimitMessage(savedCount),
      });
    }

    const result = await advancePlanConversation({ experience, answers });

    // One step of the interview: either the next question (with its four
    // suggested answers) or the plan itself.
    if (result.step === "question") {
      return res.status(200).json({
        success: true,
        step: "question",
        question: result.question,
        options: result.options,
        questionNumber: answers.length + 1,
        maxQuestions: MAX_PLAN_QUESTIONS,
      });
    }

    // A preview only. Nothing is saved until the student accepts it.
    return res.status(200).json({
      success: true,
      step: "plan",
      question: null,
      options: [],
      preview: {
        ...result.plan,
        experienceId: experience._id.toString(),
        experienceTitle: experience.eventName,
      },
    });
  } catch (error) {
    console.error("AI action plan conversation error:", {
      experienceId: req.params.experienceId,
      code: error.code,
      status: error.status,
      message: error.message,
    });

    if (error.code === "GEMINI_QUOTA_EXCEEDED") {
      return res.status(429).json({
        success: false,
        code: "GEMINI_QUOTA_EXCEEDED",
        message:
          "The AI usage limit has been reached. Please try again after the quota resets.",
      });
    }

    if (error.code === "GEMINI_CONFIG_ERROR") {
      return res.status(503).json({
        success: false,
        code: "GEMINI_CONFIG_ERROR",
        message: "AI planning is temporarily unavailable.",
      });
    }

    return res.status(502).json({
      success: false,
      code: error.code || "AI_GENERATION_FAILED",
      message:
        "We couldn't continue the AI plan just now. Please try again later.",
    });
  }
};

const acceptAiPlan = async (req, res) => {
  try {
    const user = await getCurrentUser(req);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found.",
      });
    }

    const experience = await getOwnedExperience(
      user,
      req.params.experienceId
    );

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: "Experience not found.",
      });
    }

    const { title, tasks } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      !Array.isArray(tasks) ||
      tasks.length < 3 ||
      tasks.length > 5 ||
      tasks.some(
        (task) =>
          typeof task?.title !== "string" ||
          !task.title.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid AI action plan.",
      });
    }

    const actionPlan = await createActionPlanWithLimits({
      userId: user._id,
      experienceId: experience._id,
      title: title.trim(),
      source: "ai",
      tasks: tasks.map((task) => ({
        title: task.title.trim(),
      })),
    });

    return res.status(201).json({
      success: true,
      message: "AI action plan accepted.",
      actionPlan,
    });
  } catch (error) {
    if (error instanceof PlanLimitError) {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Accept AI action plan error:", {
      experienceId: req.params.experienceId,
      message: error.message,
    });

    return res.status(500).json({
      success: false,
      message: "Unable to save the AI action plan.",
    });
  }
};

module.exports = {
  planConversation,
  acceptAiPlan,
};
