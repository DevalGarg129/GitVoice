import { publishReview } from "../services/publishReview.service.js";

export async function publishApprovedReview(req, res) {
  try {
    const { pullRequestUrl, reviewedHeadSha, selectedFindings, approved } =
      req.body;

    if (approved !== true) {
      return res.status(403).json({
        success: false,
        message: "Explicit user approval is required",
      });
    }

    if (
      typeof pullRequestUrl !== "string" ||
      typeof reviewedHeadSha !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Pull request URL and reviewed commit are required",
      });
    }

    const result = await publishReview({
      pullRequestUrl,
      reviewedHeadSha,
      selectedFindings,
    });

    return res.status(200).json({
      success: true,
      message: "Approved review published to GitHub",
      data: result,
    });
  } catch (error) {
    console.error("Publishing review failed:", error.message);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to publish review",
    });
  }
}
