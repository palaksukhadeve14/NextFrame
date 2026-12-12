
const User = require("../models/User");
const Experience = require("../models/Experience");
const PlanningSession = require("../models/PlanningSession");
const ActionPlan = require("../models/ActionPlan");

const {
  generateQuestion,
  generateActionPlan,
} = require("../services/geminiService");

const MAX_QUESTIONS = 4;

// Get the MongoDB user associated with the verified Firebase account
async function getCurrentUser(req) {
  return User.findOne({ firebaseUid: req.user.uid });
}

// Start or resume a reflection session
const startSession = async (req, res) => {
  try {
    const user = await getCurrentUser(req);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found.",
      });
    }

    const { experienceId } = req.body;

    const experience = await Experience.findOne({
      _id: experienceId,
      userId: user._id,
    });

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: "Experience not found.",
      });
    }

    // Resume an existing session instead of creating duplicates.
    let session = await PlanningSession.findOne({
      userId: user._id,
      experienceId,
      status: { $in: ["in_progress", "ready_to_plan"] },
    });

    if (session) {
      return res.status(200).json({
        success: true,
        session,
      });
    }

    session = new PlanningSession({
      userId: user._id,
      experienceId,
      questions: [],
      status: "in_progress",
    });

    const result = await generateQuestion({
      experience,
      previousQuestions: [],
    });

    if (result.isComplete) {
      session.status = "ready_to_plan";
    } else {
      session.questions.push({
        question: result.question,
        options: result.options,
        allowCustomAnswer: result.allowCustomAnswer,
      });
    }

    await session.save();

    return res.status(201).json({
      success: true,
      session,
    });
  } catch (error) {
    console.error("Start reflection session error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not start reflection session.",
    });
  }
};

// Save an answer and decide whether another question is needed
const answerSession = async (req, res) => {
  try {
    const user = await getCurrentUser(req);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found.",
      });
    }

    const { sessionId } = req.params;
    const { answer } = req.body;

    if (typeof answer !== "string" || !answer.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide an answer.",
      });
    }

    const session = await PlanningSession.findOne({
      _id: sessionId,
      userId: user._id,
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Planning session not found.",
      });
    }

    if (session.status !== "in_progress") {
      return res.status(400).json({
        success: false,
        message: "This reflection session is not accepting answers.",
      });
    }

    const currentQuestion = session.questions[session.questions.length - 1];

    if (!currentQuestion || currentQuestion.answer.trim()) {
      return res.status(400).json({
        success: false,
        message: "There is no unanswered question.",
      });
    }

    currentQuestion.answer = answer.trim();

    // Four answered questions means reflection must stop.
    if (session.questions.length >= MAX_QUESTIONS) {
      session.status = "ready_to_plan";
      await session.save();

      return res.status(200).json({
        success: true,
        session,
      });
    }

    const experience = await Experience.findOne({
      _id: session.experienceId,
      userId: user._id,
    });

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: "Experience not found.",
      });
    }

    // Gemini decides whether enough information has been collected.
    const result = await generateQuestion({
      experience,
      previousQuestions: session.questions,
    });

    if (result.isComplete) {
      session.status = "ready_to_plan";
    } else {
      session.questions.push({
        question: result.question,
        options: result.options,
        allowCustomAnswer: result.allowCustomAnswer,
      });
    }

    await session.save();

    return res.status(200).json({
      success: true,
      session,
    });
  } catch (error) {
    console.error("Answer reflection error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not save reflection answer.",
    });
  }
};

// Generate an AI plan preview. Do NOT save it yet.
const generatePlan = async (req, res) => {
  try {
    const user = await getCurrentUser(req);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found.",
      });
    }

    const { sessionId } = req.params;

    const session = await PlanningSession.findOne({
      _id: sessionId,
      userId: user._id,
      status: "ready_to_plan",
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Completed reflection session not found.",
      });
    }

    const experience = await Experience.findOne({
      _id: session.experienceId,
      userId: user._id,
    });

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: "Experience not found.",
      });
    }

    const preview = await generateActionPlan({
      experience,
      questions: session.questions,
    });

    return res.status(200).json({
      success: true,
      preview:{
        ...preview,
        experienceId:experience._id.toString(),
        experienceTitle:experience.eventName,
        planningSessionId:session._id.toString()
      },
    });
  } catch (error) {
    console.error("Generate AI plan error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not generate AI action plan.",
    });
  }
};

// Save the AI plan only after the user accepts it
const acceptAiPlan = async (req, res) => {
  try {
    const user = await getCurrentUser(req);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found.",
      });
    }

    const { sessionId } = req.params;
    const { title, tasks } = req.body;

    if (
      !title?.trim() ||
      !Array.isArray(tasks) ||
      tasks.length < 3 ||
      tasks.length > 5 ||
      tasks.some((task) => !task.title?.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid AI action plan.",
      });
    }

    const session = await PlanningSession.findOne({
      _id: sessionId,
      userId: user._id,
      status: "ready_to_plan",
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Planning session not found or already completed.",
      });
    }

    const existingPlan = await ActionPlan.findOne({
      planningSessionId: session._id,
    });

    if (existingPlan) {
      return res.status(409).json({
        success: false,
        message: "An action plan already exists for this session.",
      });
    }

    const actionPlan = await ActionPlan.create({
      userId: user._id,
      experienceId: session.experienceId,
      planningSessionId: session._id,
      title: title.trim(),
      source: "ai",
      status: "active",
      tasks: tasks.map((task) => ({
        title: task.title.trim(),
      })),
    });

    session.status = "completed";
    await session.save();

    return res.status(201).json({
      success: true,
      message: "AI action plan accepted.",
      actionPlan,
    });
  } catch (error) {
    console.error("Accept AI plan error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not accept AI action plan.",
    });
  }
};

module.exports = {
  startSession,
  answerSession,
  generatePlan,
  acceptAiPlan,
};
