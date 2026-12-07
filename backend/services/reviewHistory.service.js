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

const Review = mongoose.models.Review || mongoose.model("Review", reviewSchema);

const SEVERITIES = ["critical", "high", "medium", "low", "info"];

function calculateStatistics(files = []) {
  const counts = {
    filesAnalyzed: files.length,
    totalFindings: 0,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    info: 0,
  };

  for (const file of files) {
    for (const finding of file.findings || []) {
      counts.totalFindings++;
      const severity = String(finding.severity || "info").toLowerCase();
      if (SEVERITIES.includes(severity)) counts[severity]++;
      else counts.info++;
    }
  }

  return counts;
}

async function saveReview({ userId, reviewType, report }) {
  if (!mongoose.isValidObjectId(userId)) {
    throw new Error("Invalid authenticated user");
  }
  if (!["repository", "pull_request"].includes(reviewType)) {
    throw new Error("Invalid review type");
  }

  const files = (report.files || []).map((file) => {
    const aiFindings =
      file.aiReview?.findings || file.ai_review?.findings || [];
    const staticFindings =
      file.staticAnalysis?.findings || file.static_analysis?.findings || [];

    return {
      path: file.filePath || file.path,
      language: file.language,
      complexity:
        file.staticAnalysis?.complexity ||
        file.static_analysis?.complexity ||
        file.complexity,
      findings: [...aiFindings, ...staticFindings].map((finding) => ({
        title: finding.title || finding.message || "Untitled finding",
        category: finding.category,
        severity: String(finding.severity || "info").toLowerCase(),
        confidence: finding.confidence,
        filePath: finding.filePath || file.filePath || file.path,
        line: finding.line,
        explanation: finding.explanation || finding.message,
        impact: finding.impact,
        recommendation: finding.recommendation,
        suggestedCode: finding.suggested_code || finding.suggestedCode,
        source:
          finding.source ||
          (staticFindings.includes(finding) ? "static-analysis" : "gemini"),
      })),
    };
  });

  if (report.findings?.length) {
    for (const finding of report.findings) {
      const filePath = finding.filePath || finding.path;
      const file = files.find((item) => item.path === filePath);
      if (!file) continue;

      const exists = file.findings.some(
        (item) =>
          item.filePath === filePath &&
          item.line === finding.line &&
          item.title === finding.title,
      );
      if (!exists) {
        file.findings.push({
          title: finding.title || "Untitled finding",
          category: finding.category,
          severity: String(finding.severity || "info").toLowerCase(),
          confidence: finding.confidence,
          filePath,
          line: finding.line,
          explanation: finding.explanation,
          impact: finding.impact,
          recommendation: finding.recommendation,
          suggestedCode: finding.suggestedCode,
          source: "gemini",
        });
      }
    }
  }

  const repository =
    typeof report.repository === "string"
      ? (() => {
          const [owner, name] = report.repository.split("/");
          return { owner, name, fullName: report.repository };
        })()
      : {
          owner: report.repository?.owner,
          name: report.repository?.name,
          fullName:
            report.repository?.fullName ||
            (report.repository?.owner && report.repository?.name
              ? `${report.repository.owner}/${report.repository.name}`
              : undefined),
          url: report.repository?.url,
        };

  const statistics = calculateStatistics(files);

  return Review.create({
    userId,
    reviewType,
    repository,
    pullRequest:
      reviewType === "pull_request"
        ? {
            number: report.pullRequest?.number,
            url: report.pullRequest?.url,
            headSha:
              report.pullRequest?.headSha || report.pullRequest?.head_sha,
            baseBranch:
              report.pullRequest?.baseBranch || report.pullRequest?.baseBranch,
            headBranch:
              report.pullRequest?.headBranch || report.pullRequest?.headBranch,
          }
        : undefined,
    summary:
      report.summary ||
      report.ai_review?.overall_assessment ||
      report.overall_assessment ||
      "",
    statistics,
    files,
    status: "analyzed",
  });
}

async function getReviewHistory({ userId, page = 1, limit = 10, reviewType }) {
  const filter = { userId };
  if (reviewType && ["repository", "pull_request"].includes(reviewType)) {
    filter.reviewType = reviewType;
  }

  const skip = (page - 1) * limit;
  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .select("-files")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Review.countDocuments(filter),
  ]);

  return {
    reviews,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function getReviewById(reviewId, userId) {
  if (!mongoose.isValidObjectId(reviewId)) {
    throw new Error("Invalid review ID");
  }
  return Review.findOne({ _id: reviewId, userId }).lean();
}

async function getReviewAnalytics(userId) {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const [totals, severity, repositories, recurringIssues] = await Promise.all([
    Review.aggregate([
      { $match: { userId: userObjectId } },
      {
        $group: {
          _id: null,
          totalReviews: { $sum: 1 },
          totalFiles: { $sum: "$statistics.filesAnalyzed" },
          totalFindings: { $sum: "$statistics.totalFindings" },
          publishedReviews: {
            $sum: { $cond: [{ $eq: ["$status", "published"] }, 1, 0] },
          },
        },
      },
    ]),
    Review.aggregate([
      { $match: { userId: userObjectId } },
      {
        $group: {
          _id: null,
          critical: { $sum: "$statistics.critical" },
          high: { $sum: "$statistics.high" },
          medium: { $sum: "$statistics.medium" },
          low: { $sum: "$statistics.low" },
          info: { $sum: "$statistics.info" },
        },
      },
    ]),
    Review.aggregate([
      { $match: { userId: userObjectId } },
      {
        $group: {
          _id: "$repository.fullName",
          reviews: { $sum: 1 },
          findings: { $sum: "$statistics.totalFindings" },
        },
      },
      { $sort: { reviews: -1 } },
      { $limit: 5 },
    ]),
    Review.aggregate([
      { $match: { userId: userObjectId } },
      { $unwind: "$files" },
      { $unwind: "$files.findings" },
      {
        $group: {
          _id: "$files.findings.title",
          occurrences: { $sum: 1 },
          severity: { $first: "$files.findings.severity" },
        },
      },
      { $sort: { occurrences: -1 } },
      { $limit: 5 },
    ]),
  ]);

  return {
    totals: totals[0] || {
      totalReviews: 0,
      totalFiles: 0,
      totalFindings: 0,
      publishedReviews: 0,
    },
    severity: severity[0] || {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
      info: 0,
    },
    topRepositories: repositories,
    recurringIssues,
  };
}

module.exports = {
  saveReview,
  getReviewHistory,
  getReviewById,
  getReviewAnalytics,
};
