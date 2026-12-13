const express = require("express");
const cors = require("cors");
require("dotenv").config();

const userRoutes = require("./routes/userRoutes");
const experienceRoutes = require("./routes/experienceRoutes");
const actionPlanRoutes = require("./routes/actionPlanRoutes");
const aiRoutes = require("./routes/aiRoutes");

const connectDB = require("./config/db");
const { corsOptions } = require("./config/corsOptions");

const app = express();

// Middleware
app.use(
  cors({
    ...corsOptions,
  })
);

app.use(express.json());

// API Routes
app.use("/api/users", userRoutes);
app.use("/api/experiences", experienceRoutes);
app.use("/api/action-plans", actionPlanRoutes);
app.use("/api/ai", aiRoutes);

// Health Check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "NextFrame API is running!",
  });
});

// Start server after database connection
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
      console.log(`NextFrame server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
