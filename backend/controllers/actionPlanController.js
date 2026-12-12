const ActionPlan = require("../models/ActionPlan");
const User = require("../models/User");
const Experience = require("../models/Experience");
const {
  createActionPlanWithLimits,
  PlanLimitError,
} = require("../services/actionPlanService");

// Shape a plan the way the frontend expects: experienceId stays a plain id,
// with the experience title alongside it so cards and links stay correct.
function toPlanResponse(plan) {
  const raw = plan.toObject ? plan.toObject() : plan;
  const experience = raw.experienceId;

  return {
    ...raw,
    experienceId: experience?._id ?? experience ?? null,
    experienceTitle: experience?.eventName ?? "Experience",
    experienceType: experience?.experienceType ?? null,
  };
}

// Create a personal action plan
const createActionPlan = async (req, res) => {
  try {
    const user = await User.findOne({
      firebaseUid: req.user.uid,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found.",
      });
    }

    const { experienceId, title, tasks } = req.body;

    // Check whether the experience belongs to this user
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

    if (
      typeof title !== "string" ||
      !title.trim() ||
      !Array.isArray(tasks) ||
      tasks.length === 0 ||
      tasks.some((task) => typeof task?.title !== "string" || !task.title.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Title and at least one task are required.",
      });
    }

    // Enforces both rules (max two plans, max one AI plan) and never
    // overwrites an existing plan - every call inserts a new document.
    const actionPlan = await createActionPlanWithLimits({
      userId: user._id,
      experienceId: experience._id,
      title: title.trim(),
      source: "student",
      tasks: tasks.map((task) => ({ title: task.title.trim() })),
    });

    res.status(201).json({
      success: true,
      message: "Personal action plan created successfully.",
      actionPlan,
    });
  } catch (error) {
    if (error instanceof PlanLimitError) {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Create action plan error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to create action plan.",
    });
  }
};


// Get all action plans of the logged-in user
const getActionPlans = async (req, res) => {
  try {
    const user = await User.findOne({
      firebaseUid: req.user.uid,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found.",
      });
    }

    const actionPlans = await ActionPlan.find({
      userId: user._id,
    })
      .populate("experienceId", "eventName experienceType")
      .sort({ createdAt: -1 });

    const plans = actionPlans.map(toPlanResponse);

    res.status(200).json({
      success: true,
      count: plans.length,
      actionPlans: plans,
    });

  } catch (error) {
    console.error("Get action plans error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch action plans.",
    });
  }
};

// Update the status of a task in an action plan
const updateTaskStatus = async (req, res) => {
  try {
    const user = await User.findOne({
      firebaseUid: req.user.uid,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found.",
      });
    }

    // Find the action plan belonging to this user
    const actionPlan = await ActionPlan.findOne({
      _id: req.params.id,
      userId: user._id,
    });

    if (!actionPlan) {
      return res.status(404).json({
        success: false,
        message: "Action plan not found.",
      });
    }

    // Only active plans can be updated
    if (actionPlan.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Only active action plans can be updated.",
      });
    }

    const { status } = req.body;

    if (!["active", "completed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task status.",
      });
    }

    // Find the task using its MongoDB subdocument ID
    const task = actionPlan.tasks.id(req.params.taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    // Update task status and completion date
    task.status = status;
    task.completedAt = status === "completed" ? new Date() : null;

    // Check whether all tasks are completed
    const allTasksCompleted =
      actionPlan.tasks.length > 0 &&
      actionPlan.tasks.every(
        (task) => task.status === "completed"
      );

    actionPlan.status = allTasksCompleted ? "completed" : "active";

    await actionPlan.save();

    return res.status(200).json({
      success: true,
      message: "Task status updated successfully.",
      actionPlan,
    });
  } catch (error) {
    console.error("Update task status error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update task status.",
    });
  }
};


// Get one action plan by its own id (ownership enforced)
const getActionPlanById = async (req, res) => {
  try {
    const user = await User.findOne({
      firebaseUid: req.user.uid,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found.",
      });
    }

    const actionPlan = await ActionPlan.findOne({
      _id: req.params.id,
      userId: user._id,
    }).populate("experienceId", "eventName experienceType");

    if (!actionPlan) {
      return res.status(404).json({
        success: false,
        message: "Action plan not found.",
      });
    }

    return res.status(200).json({
      success: true,
      actionPlan: toPlanResponse(actionPlan),
    });
  } catch (error) {
    console.error("Get action plan error:", req.params.id, error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch action plan.",
    });
  }
};

module.exports = {
  createActionPlan,
  getActionPlans,
  getActionPlanById,
  updateTaskStatus,
};

