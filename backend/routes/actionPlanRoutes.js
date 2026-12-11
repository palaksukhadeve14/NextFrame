const express = require("express");
const router = express.Router();

const { verifyFirebaseToken } = require("../middleware/authMiddleware");

const {
  createActionPlan,
  getActionPlans,
} = require("../controllers/actionPlanController");

// Protect all action plan routes
router.use(verifyFirebaseToken);

// Create a personal action plan
router.post("/", createActionPlan);

// Get all action plans of the logged-in user
router.get("/", getActionPlans);

module.exports = router;
