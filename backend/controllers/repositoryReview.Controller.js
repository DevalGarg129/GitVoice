const { reviewRepository } = require("../services/repositoryReview.service");

const analyzeRepository = async (req, res) => {
  try {
    const { repositoryUrl } = req.body;

    if (!repositoryUrl || typeof repositoryUrl !== "string") {
      return res.status(400).json({
        success: false,
        message: "Github repo URL is required",
      });
    }

    const report = await reviewRepository(repositoryUrl);

    return res.status(200).json({
      success: true,
      message: "repo analysis completed",
      data: report,
    });
  } catch (error) {
    console.error("repository review failed: ", error.message);
    return res.status(400).json({
      success: false,
      message: error.message || "Repository Analysis Failed",
    });
  }
};

module.exports = { analyzeRepository };
