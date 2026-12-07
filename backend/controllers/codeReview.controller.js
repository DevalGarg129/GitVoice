const { analyzeCode } = require("../services/pythonEngine.service.js");

const reviewCode = async (req, res) => {
  try {
    const { sourceCode } = req.body;

    if (!sourceCode || typeof sourceCode !== "string") {
      return res.status(400).json({
        success: false,
        message: "Source code is required",
      });
    }

    if (sourceCode.length > 200000) {
      return res.status(413).json({
        success: false,
        message: "Source code exceeds the size limit",
      });
    }

    const result = await analyzeCode(sourceCode);

    return res.status(200).json({
      success: true,
      message: "Code review completed",
      data: result.data,
    });
  } catch (error) {
    console.error("Review Controller Error:", error.message);

    return res.status(502).json({
      success: false,
      message: "Unable to complete code review",
    });
  }
};

module.exports = { reviewCode };
