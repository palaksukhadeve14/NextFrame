const { auth } = require("../config/firebase");
const User = require("../models/User");

const verifyFirebaseToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please log in.",
      });
    }

    const token = authHeader.split(" ")[1];
    const decodedToken = await auth.verifyIdToken(token);

    req.user = decodedToken;
    next();
  } catch (error) {
    console.error("Authentication error:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token.",
    });
  }
};

/**
 * Allows access only when the authenticated student
 * has a MongoDB profile with at least one valid interest.
 */
const requireCompletedProfile = async (req, res, next) => {
  try {
    const user = await User.findOne({
      firebaseUid: req.user.uid,
    }).select("interests");

    const interests = Array.isArray(user?.interests)
      ? user.interests
          .filter((interest) => typeof interest === "string")
          .map((interest) => interest.trim())
          .filter(Boolean)
      : [];

    if (!user || interests.length === 0) {
      return res.status(403).json({
        success: false,
        code: "PROFILE_INCOMPLETE",
        message: "Please complete your profile by selecting at least one interest.",
      });
    }

    next();
  } catch (error) {
    console.error("Profile completion check error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to verify profile completion.",
    });
  }
};

module.exports = {
  verifyFirebaseToken,
  requireCompletedProfile,
};
