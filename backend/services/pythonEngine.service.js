const axios = require("axios");

const pythonClient = axios.create({
  baseURL: process.env.PYTHON_ENGINE_URL || "http://localhost:8001",
  timeout: 120000,
  headers: {
    "Content-Type": "application/json",
  },
});

const analyzeCode = async (sourceCode) => {
  try {
    const response = await pythonClient.post("/analyze", {
      source_code: sourceCode,
    });

    return response.data;
  } catch (error) {
    console.error(
      "Python Engine Error:",
      error.response?.data || error.message,
    );

    throw new Error("Code analysis service is unavailable");
  }
};

module.exports = { analyzeCode };
