const express = require("express");
const router = express.Router();

const { verifyFirebaseToken } = require("../middleware/authMiddleware");
const {
  syncUser,
  getProfile,
  updateProfile,
} = require("../controllers/userController");

router.use(verifyFirebaseToken);

router.post("/sync", syncUser);
router.get("/profile", getProfile);
router.put("/profile", updateProfile);

module.exports = router;
