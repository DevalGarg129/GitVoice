const mongoose = require("mongoose");

const findingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: String,
    severity: {
      type: String,
      enum: ["critical", "high", "medium", "low", "info"],
      default: "info",
    },
    confidence: Number,
    filePath: String,
    line: mongoose.Schema.Types.Mixed,
    explanation: String,
    impact: String,
    recommendation: String,
    suggestedCode: String,
    source: String,
    status: {
      type: String,
      enum: ["open", "resolved", "ignored"],
      default: "open",
    },
    reviewerNote: {
      type: String,
      default: "",
      maxlength: 1000,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { _id: false },
);

const fileSchema = new mongoose.Schema(
  {
    path: String,
    language: String,
    complexity: mongoose.Schema.Types.Mixed,
    findings: [findingSchema],
  },
  { _id: false },
);

const reviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    reviewType: {
      type: String,
      enum: ["repository", "pull_request"],
      required: true,
    },
    repository: {
      owner: String,
      name: String,
      fullName: String,
      url: String,
    },
    pullRequest: {
      number: Number,
      url: String,
      headSha: String,
      baseBranch: String,
      headBranch: String,
    },
    summary: String,
    statistics: {
      filesAnalyzed: { type: Number, default: 0 },
      totalFindings: { type: Number, default: 0 },
      critical: { type: Number, default: 0 },
      high: { type: Number, default: 0 },
      medium: { type: Number, default: 0 },
      low: { type: Number, default: 0 },
      info: { type: Number, default: 0 },
    },
    files: [fileSchema],
    status: {
      type: String,
      enum: ["analyzed", "published"],
      default: "analyzed",
    },
  },
  { timestamps: true },
);

module.exports =
  mongoose.models.Review || mongoose.model("Review", reviewSchema);
