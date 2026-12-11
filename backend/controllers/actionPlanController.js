
const ActionPlan = require("../models/ActionPlan");
const User = require("../models/User");
const Experience = require("../models/Experience");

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

    if (!title || !Array.isArray(tasks) || tasks.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Title and at least one task are required.",
      });
    }

    const actionPlan = await ActionPlan.create({
      userId: user._id,
      experienceId,
      title,
      source: "student",
      status: "active",
      tasks: tasks.map((task) => ({
        title: task.title,
      })),
    });

    res.status(201).json({
      success: true,
      message: "Personal action plan created successfully.",
      actionPlan,
    });
  } catch (error) {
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

    res.status(200).json({
      success: true,
      count: actionPlans.length,
      actionPlans,
    });
  } catch (error) {
    console.error("Get action plans error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch action plans.",
    });
  }
};

module.exports = {
  createActionPlan,
  getActionPlans,
};
