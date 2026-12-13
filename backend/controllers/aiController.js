const User = require("../models/User");
const Experience = require("../models/Experience");
const ActionPlan = require("../models/ActionPlan");

const { generateActionPlan } = require("../services/geminiService");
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

const generatePlan = async (req, res) => {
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

    const preview = await generateActionPlan({ experience });

    return res.status(200).json({
      success: true,
      preview: {
        ...preview,
        experienceId: experience._id.toString(),
        experienceTitle: experience.eventName,
      },
    });
  } catch (error) {
    console.error("Generate AI action plan error:", {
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
          "The AI usage limit has been reached. Please try generating your plan again after the quota resets.",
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
        "We couldn't generate an action plan just now. Please try again later.",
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
  generatePlan,
  acceptAiPlan,
};
