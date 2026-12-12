
const express = require("express");
const router = express.Router();

const { generatePlan, acceptAiPlan } = require("../controllers/aiController");

const { verifyFirebaseToken } = require("../middleware/authMiddleware");

// All AI routes require Firebase authentication.
router.use(verifyFirebaseToken);

// Generate an AI action-plan preview from a saved experience (nothing is saved)
router.post("/experiences/:experienceId/plan", generatePlan);

// Accept the preview and save it as the student's one AI plan for that experience
router.post("/experiences/:experienceId/accept", acceptAiPlan);

module.exports = router;
