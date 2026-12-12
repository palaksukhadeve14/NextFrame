
const Experience = require("../models/Experience");
const User = require("../models/User");
const ActionPlan = require("../models/ActionPlan");


// Create a new experience
const createExperience = async (req, res) => {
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

    const {
      eventName,
      experienceType,
      customExperienceType,
      location,
      whatExperienced,
      whatLearned,
      peopleMetOrWentWith,
      memorableMoments,
      implementOrExplore,
    } = req.body;

    const experience = await Experience.create({
      userId: user._id,
      eventName,
      experienceType,
      customExperienceType,
      location,
      whatExperienced,
      whatLearned,
      peopleMetOrWentWith,
      memorableMoments,
      implementOrExplore,
    });

    res.status(201).json({
      success: true,
      message: "Experience saved successfully.",
      experience,
    });
  } catch (error) {
    console.error("Create experience error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to save experience.",
    });
  }
};

// Get all experiences of the logged-in user
const getExperiences = async (req, res) => {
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

    const experiences = await Experience.find({
      userId: user._id,
    }).sort({ createdAt: -1 });

    // How many action plans each entry already has (drives the card badge).
    const planCounts = await ActionPlan.aggregate([
      {
        $match: {
          userId: user._id,
          experienceId: { $in: experiences.map((item) => item._id) },
        },
      },
      { $group: { _id: "$experienceId", count: { $sum: 1 } } },
    ]);

    const countsByExperience = new Map(
      planCounts.map((row) => [String(row._id), row.count])
    );

    const payload = experiences.map((experience) => {
      const planCount = countsByExperience.get(String(experience._id)) ?? 0;

      return { ...experience.toObject(), planCount, hasPlan: planCount > 0 };
    });

    res.status(200).json({
      success: true,
      count: payload.length,
      experiences: payload,
    });

  } catch (error) {
    console.error("Get experiences error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch experiences.",
    });
  }
};

// Get one experience
const getExperienceById = async (req, res) => {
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

    const experience = await Experience.findOne({
      _id: req.params.id,
      userId: user._id,
    });

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: "Experience not found.",
      });
    }

    // Every saved plan for this entry, oldest first. The details page needs
    // the real state: is there already an AI plan, and is the limit reached?
    const plans = await ActionPlan.find({
      userId: user._id,
      experienceId: experience._id,
    }).sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      experience,
      plans,
    });

  } catch (error) {
    console.error("Get experience error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch experience.",
    });
  }
};

// Update an experience
const updateExperience = async (req, res) => {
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

    const allowedFields = [
      "eventName",
      "experienceType",
      "customExperienceType",
      "location",
      "whatExperienced",
      "whatLearned",
      "peopleMetOrWentWith",
      "memorableMoments",
      "implementOrExplore",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const experience = await Experience.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: user._id,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: "Experience not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Experience updated successfully.",
      experience,
    });
  } catch (error) {
    console.error("Update experience error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update experience.",
    });
  }
};

// Delete an experience
const deleteExperience = async (req, res) => {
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

    const experience = await Experience.findOneAndDelete({
      _id: req.params.id,
      userId: user._id,
    });

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: "Experience not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Experience deleted successfully.",
    });
  } catch (error) {
    console.error("Delete experience error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to delete experience.",
    });
  }
};

module.exports = {
  createExperience,
  getExperiences,
  getExperienceById,
  updateExperience,
  deleteExperience,
};
