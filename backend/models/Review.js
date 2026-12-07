import mongoose from "mongoose";
import Review from "../models/Review.js";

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
      const severity = String(finding.severity || "info").toLowerCase();

      counts.totalFindings++;

      if (SEVERITIES.includes(severity)) {
        counts[severity]++;
      } else {
        counts.info++;
      }
    }
  }

  return counts;
}

export async function saveReview({ userId, reviewType, report }) {
  if (!mongoose.isValidObjectId(userId)) {
    throw new Error("Invalid authenticated user");
  }

  if (!["repository", "pull_request"].includes(reviewType)) {
    throw new Error("Invalid review type");
  }

  const files = (report.files || []).map((file) => ({
    path: file.filePath || file.path,
    language: file.language,
    complexity: file.static_analysis?.complexity || file.complexity,
    findings: [
      ...(file.ai_review?.findings || []),
      ...(file.static_analysis?.findings || []),
    ].map((finding) => ({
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
        (file.static_analysis?.findings?.includes(finding)
          ? "static-analysis"
          : "gemini"),
    })),
  }));

  // Some PR reports expose AI findings at report level.
  // Preserve those if the individual file objects don't contain them.
  if (files.length && report.findings?.length) {
    const existing = new Set(
      files.flatMap((file) =>
        file.findings.map((f) => `${f.filePath}:${f.line}:${f.title}`),
      ),
    );

    for (const finding of report.findings) {
      const filePath = finding.filePath || finding.path;
      const key = `${filePath}:${finding.line}:${finding.title}`;

      if (existing.has(key)) continue;

      const file = files.find((item) => item.path === filePath);
      if (file) {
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

  const statistics = calculateStatistics(files);

  const review = await Review.create({
    userId,
    reviewType,

    repository: {
      owner: report.repository?.owner,
      name: report.repository?.name,
      fullName: report.repository?.fullName,
      url: report.repository?.url,
    },

    pullRequest:
      reviewType === "pull_request"
        ? {
            number: report.pullRequest?.number,
            url: report.pullRequest?.url,
            headSha: report.pullRequest?.headSha,
            baseBranch: report.pullRequest?.baseBranch,
            headBranch: report.pullRequest?.headBranch,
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

  return review;
}

export async function getReviewHistory({
  userId,
  page = 1,
  limit = 10,
  reviewType,
}) {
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

export async function getReviewById(reviewId, userId) {
  if (!mongoose.isValidObjectId(reviewId)) {
    throw new Error("Invalid review ID");
  }

  return Review.findOne({
    _id: reviewId,
    userId,
  }).lean();
}

export async function getReviewAnalytics(userId) {
  const [totals, severity, repositories, recurringIssues] = await Promise.all([
    Review.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      {
        $group: {
          _id: null,
          totalReviews: { $sum: 1 },
          totalFiles: {
            $sum: "$statistics.filesAnalyzed",
          },
          totalFindings: {
            $sum: "$statistics.totalFindings",
          },
          publishedReviews: {
            $sum: {
              $cond: [{ $eq: ["$status", "published"] }, 1, 0],
            },
          },
        },
      },
    ]),

    Review.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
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
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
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
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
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
