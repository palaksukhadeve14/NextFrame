const express = require("express");
const router = express.Router();

const {
  verifyFirebaseToken,
  requireCompletedProfile,
} = require("../middleware/authMiddleware");

const { planConversation, acceptAiPlan } = require("../controllers/aiController");

router.use(verifyFirebaseToken, requireCompletedProfile);

// One adaptive step of the AI planning interview: the next question, or the
// plan preview. Nothing is saved here.
router.post("/experiences/:experienceId/plan/conversation", planConversation);
router.post("/experiences/:experienceId/accept", acceptAiPlan);

module.exports = router;
