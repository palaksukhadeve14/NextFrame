
const User = require("../models/User");

const syncUser = async (req, res) => {
  try {
    const { uid, email } = req.user;
    const name = (req.body.name || req.user.name || "Student").trim();

    const user = await User.findOneAndUpdate(
      { firebaseUid: uid },
      {
        $set: { name, email },
        $setOnInsert: { interests: [] },
      },
      { upsert: true, returnDocument: "after", runValidators: true }
    );

    res.json({ success: true, user });
  } catch (error) {
    console.error("User sync error:", error.message);
    res.status(500).json({ success: false, message: "Unable to sync profile." });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid });

    if (!user) {
      return res.status(404).json({ success: false, message: "Profile not found." });
    }

    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to fetch profile." });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, interests } = req.body;
    const cleaned = [...new Set(
      (Array.isArray(interests) ? interests : [])
        .filter((item) => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean)
    )];

    if (!name?.trim() || cleaned.length === 0 || cleaned.length > 12) {
      return res.status(400).json({
        success: false,
        code: "PROFILE_INCOMPLETE",
        message: "Enter your name and select 1–12 interests.",
      });
    }

    const user = await User.findOneAndUpdate(
      { firebaseUid: req.user.uid },
      {
        $set: { name: name.trim(), interests: cleaned },
        // Recreates the profile if the first sync after signup never landed.
        $setOnInsert: { email: req.user.email },
      },
      { upsert: true, returnDocument: "after", runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "Profile not found. Sync your account first." });
    }

    res.json({ success: true, user });
  } catch (error) {
    console.error("Profile update error:", error.message);
    res.status(500).json({ success: false, message: "Unable to save profile." });
  }
};

module.exports = { syncUser, getProfile, updateProfile };
