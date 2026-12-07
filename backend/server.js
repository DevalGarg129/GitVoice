const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("./config/db");

// Existing routes
const codeReviewRoutes = require("./routes/codeReview.routes.js");
const repositoryReviewRoutes = require("./routes/repositoryReview.routes.js");
const pullRequestReviewRoutes = require("./routes/pullRequestReview.routes.js");
const publishReviewRoutes = require("./routes/publishReview.routes.js");
const reviewHistoryRoutes = require("./routes/reviewHistory.routes.js");

// Authentication middleware
const { protect } = require("./middleware/auth.middleware.js");

// Existing application
const app = express();
const PORT = process.env.PORT || 5000;

// Connect MongoDB
connectDB();

// Security middleware
app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);

// Request middleware
app.use(express.json({ limit: "5mb" }));
app.use(morgan("dev"));

// Existing GitVoice routes
app.use("/api/repo", require("./routes/repoRoutes"));
app.use("/api/file", require("./routes/fileRoutes"));
app.use("/api/chat", require("./routes/chatRoutes"));
app.use("/api/history", require("./routes/historyRoutes"));
app.use("/api/users", require("./routes/user.routes.js"));

// Code review routes
app.use("/api/code-review", codeReviewRoutes);

// Repository review routes
app.use("/api/repository-review", protect, repositoryReviewRoutes);

// Protected pull request review routes
app.use("/api/pull-request-review", protect, pullRequestReviewRoutes);

// Protected GitHub publishing routes
app.use("/api/publish-review", protect, publishReviewRoutes);

// Protected review history routes
app.use("/api/reviews", protect, reviewHistoryRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "ok",
    version: "2.0.0",
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Application error:", err);

  if (err.response) {
    console.error("External API status:", err.response.status);
    console.error("External API response:", err.response.data);
  }

  const status = err.status || 500;

  res.status(status).json({
    success: false,
    message:
      status >= 500 ? "Internal server error" : err.message || "Request failed",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`GitVoice backend running on port ${PORT}`);
});
