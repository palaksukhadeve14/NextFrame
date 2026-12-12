
const express = require("express");
const router = express.Router();

const {
  startSession,
  answerSession,
  generatePlan,
  acceptAiPlan,
} = require("../controllers/aiController");

const { verifyFirebaseToken } = require("../middleware/authMiddleware");

// All AI reflection routes require Firebase authentication.
router.use(verifyFirebaseToken);

// Start or resume a reflection session
router.post("/sessions", startSession);

// Submit an answer and get the next question (if needed)
router.post("/sessions/:sessionId/answer", answerSession);

// Generate an AI plan preview
router.post("/sessions/:sessionId/plan", generatePlan);

// Accept and save the AI plan
router.post("/sessions/:sessionId/accept", acceptAiPlan);

module.exports = router;
