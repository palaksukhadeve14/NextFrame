const express = require("express");
const router = express.Router();

const {
  verifyFirebaseToken,
  requireCompletedProfile,
} = require("../middleware/authMiddleware");

const {
  createActionPlan,
  getActionPlans,
  getActionPlanById,
  updateTaskStatus,
} = require("../controllers/actionPlanController");

router.use(verifyFirebaseToken, requireCompletedProfile);

router.post("/", createActionPlan);
router.get("/", getActionPlans);
router.get("/:id", getActionPlanById);
router.patch("/:id/tasks/:taskId", updateTaskStatus);

module.exports = router;
