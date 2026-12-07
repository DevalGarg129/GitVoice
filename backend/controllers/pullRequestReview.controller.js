const { reviewPullRequest } = require("../services/pullRequestReview.service");
const { saveReview } = require("../services/reviewHistory.service");

const analyzePullRequest = async (req, res) => {
  try {
    const { pullRequestUrl } = req.body;

    if (!pullRequestUrl || typeof pullRequestUrl !== "string") {
      return res.status(400).json({
        success: false,
        message: "GitHub pull request URL is required",
      });
    }

    // Step 1: Analyze the pull request
    const report = await reviewPullRequest(pullRequestUrl);

    // Step 2: Save the completed report in MongoDB
    const savedReview = await saveReview({
      userId: req.user._id,
      reviewType: "pull_request",
      report,
    });

    // Step 3: Return report and saved review ID
    return res.status(200).json({
      success: true,
      message: "Pull request analysis completed and saved",
      data: report,
      reviewId: savedReview._id,
    });
  } catch (error) {
    console.error("Pull request review error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Pull request review failed",
    });
  }
};

module.exports = { analyzePullRequest };
