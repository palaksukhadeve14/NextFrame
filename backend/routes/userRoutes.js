
const express = require("express");

const router = express.Router();

const { verifyFirebaseToken } = require("../middleware/authMiddleware");
const { syncUser } = require("../controllers/userController");

// Sync Firebase user with MongoDB profile
router.post("/sync", verifyFirebaseToken, syncUser);

module.exports = router;
