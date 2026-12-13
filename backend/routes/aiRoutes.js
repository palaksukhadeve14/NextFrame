const express = require("express");
const router = express.Router();

const {
  verifyFirebaseToken,
  requireCompletedProfile,
} = require("../middleware/authMiddleware");

const { generatePlan, acceptAiPlan } = require("../controllers/aiController");

router.use(verifyFirebaseToken, requireCompletedProfile);

router.post("/experiences/:experienceId/plan", generatePlan);
router.post("/experiences/:experienceId/accept", acceptAiPlan);

module.exports = router;
