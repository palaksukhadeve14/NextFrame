
const User = require("../models/User");

const syncUser = async (req, res) => {
  try {
    const { name } = req.body;

    // Get verified details from Firebase token
    const firebaseUid = req.user.uid;
    const email = req.user.email;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required.",
      });
    }

    // Find existing user or create a new profile
    const user = await User.findOneAndUpdate(
      { firebaseUid },
      {
        $set: {
          name,
          email,
        },
        $setOnInsert: {
          interests: [],
        },
      },
      {
        returnDocument:"after",
        upsert: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "User profile synced successfully.",
      user,
    });
  } catch (error) {
    console.error("User sync error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to sync user profile.",
    });
  }
};

module.exports = { syncUser };
