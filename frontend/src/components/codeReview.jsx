import React, { useState } from "react";
import axios from "axios";

const CodeReview = () => {
  const [sourceCode, setSourceCode] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleReview = async () => {
    if (!sourceCode.trim()) {
      setError("Please enter some source code.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const response = await axios.post("/api/code-review/analyze", {
        sourceCode,
      });

      setResult(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Code review failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="code-review">
      <h1>AI Code Review</h1>

      <p>
        Analyze your code for bugs, security risks, complexity and
        maintainability.
      </p>

      <textarea
        value={sourceCode}
        onChange={(e) => setSourceCode(e.target.value)}
        placeholder="Paste your source code here..."
        rows={14}
        style={{ width: "100%", fontFamily: "monospace" }}
      />

      <button onClick={handleReview} disabled={loading}>
        {loading ? "Analyzing..." : "Review Code"}
      </button>

      {error && <p role="alert">{error}</p>}

      {result && (
        <div>
          <h2>Review Results</h2>

          <h3>Static Analysis</h3>
          <pre>{JSON.stringify(result.static_analysis, null, 2)}</pre>

          <h3>Gemini AI Review</h3>

          <h4>Quality Score: {result.ai_review.quality_score}/100</h4>

          <p>{result.ai_review.overall_assessment}</p>

          {result.ai_review.findings?.map((finding, index) => (
            <div key={index}>
              <h4>{finding.title}</h4>
              <p>Severity: {finding.severity}</p>
              <p>{finding.explanation}</p>
              <p>Recommendation: {finding.recommendation}</p>
              <pre>{finding.suggested_code}</pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CodeReview;
