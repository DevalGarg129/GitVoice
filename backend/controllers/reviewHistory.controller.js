import {
  getReviewHistory,
  getReviewById,
  getReviewAnalytics,
} from "../services/reviewHistory.service.js";

export async function getHistory(req, res) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

    const result = await getReviewHistory({
      userId: req.user._id,
      page,
      limit,
      reviewType: req.query.type,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Review history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch review history",
    });
  }
}

export async function getHistoryById(req, res) {
  try {
    const review = await getReviewById(req.params.id, req.user._id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: review,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

export async function getAnalytics(req, res) {
  try {
    const analytics = await getReviewAnalytics(req.user._id);

    return res.status(200).json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    console.error("Review analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to calculate review analytics",
    });
  }
}
