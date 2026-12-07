import React, { useState } from "react";
import axios from "axios";

export default function RepositoryReview() {
  const [repositoryUrl, setRepositoryUrl] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleAnalyze() {
    if (!repositoryUrl.trim()) {
      setError("Enter a GitHub repository URL");
      return;
    }

    setLoading(true);
    setError("");
    setReport(null);

    try {
      const response = await axios.post("/api/repository-review/analyze", {
        repositoryUrl,
      });

      setReport(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Repository analysis failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: "1000px", margin: "auto", padding: 24 }}>
      <h1>GitHub Repository Analyzer</h1>

      <p>
        Analyze Python files in a public GitHub repository using static analysis
        and Gemini AI.
      </p>

      <input
        type="url"
        value={repositoryUrl}
        onChange={(e) => setRepositoryUrl(e.target.value)}
        placeholder="https://github.com/owner/repository"
        style={{ width: "100%", padding: 12 }}
      />

      <button
        onClick={handleAnalyze}
        disabled={loading}
        style={{ marginTop: 12, padding: 12 }}
      >
        {loading ? "Analyzing repository..." : "Analyze Repository"}
      </button>

      {error && <p role="alert">{error}</p>}

      {report && (
        <section>
          <h2>
            {report.repository.owner}/{report.repository.name}
          </h2>

          <p>Branch: {report.repository.branch}</p>

          <div>
            <h3>Analysis Statistics</h3>
            <p>Files discovered: {report.statistics.filesDiscovered}</p>
            <p>Files analyzed: {report.statistics.filesAnalyzed}</p>
            <p>Files failed: {report.statistics.filesFailed}</p>
            <p>Total reported findings: {report.statistics.totalIssues}</p>
          </div>

          <h3>File Reports</h3>

          {report.files.map((file) => (
            <article
              key={file.filePath}
              style={{
                border: "1px solid #888",
                borderRadius: 8,
                padding: 16,
                marginBottom: 16,
              }}
            >
              <h4>{file.filePath}</h4>

              {file.status === "failed" ? (
                <p>{file.error}</p>
              ) : (
                <>
                  <p>
                    Static issues:{" "}
                    {file.report.static_analysis?.summary?.total_issues ?? 0}
                  </p>

                  <p>
                    AI findings: {file.report.ai_review?.findings?.length ?? 0}
                  </p>

                  <p>{file.report.ai_review?.overall_assessment}</p>

                  {file.report.ai_review?.findings?.map((finding, index) => (
                    <div key={index}>
                      <strong>{finding.title}</strong>
                      <p>Severity: {finding.severity}</p>
                      <p>{finding.explanation}</p>
                      <p>Fix: {finding.recommendation}</p>
                    </div>
                  ))}
                </>
              )}
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
