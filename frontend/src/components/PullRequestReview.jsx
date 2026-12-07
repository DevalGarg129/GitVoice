import { useState } from "react";
import axios from "axios";
import PublishReview from "./PublishReview";

const panelStyle = {
  border: "1px solid var(--border, #444)",
  borderRadius: 8,
  padding: 16,
  margin: "12px 0",
};

export default function PullRequestReview() {
  const [pullRequestUrl, setPullRequestUrl] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleReview(event) {
    event.preventDefault();
    if (!pullRequestUrl.trim()) {
      setError("Enter a GitHub pull request URL");
      return;
    }

    setLoading(true);
    setError("");
    setReport(null);
    try {
      const response = await axios.post("/api/pull-request-review/analyze", {
        pullRequestUrl: pullRequestUrl.trim(),
      });
      setReport(response.data.data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Pull request analysis failed",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 1100, margin: "auto", padding: 24 }}>
      <h1>AI Pull Request Reviewer</h1>
      <p>Review changed Python files with static analysis and AI.</p>
      <form onSubmit={handleReview}>
        <input
          type="url"
          value={pullRequestUrl}
          onChange={(event) => setPullRequestUrl(event.target.value)}
          placeholder="https://github.com/owner/repository/pull/12"
          aria-label="GitHub pull request URL"
          style={{ width: "100%", boxSizing: "border-box", padding: 12 }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{ padding: 12, marginTop: 12 }}
        >
          {loading ? "Reviewing pull request…" : "Review Pull Request"}
        </button>
      </form>

      {error && <p role="alert">{error}</p>}

      {report && (
        <section>
          <h2>
            PR #{report.pullRequest.number}: {report.pullRequest.title}
          </h2>
          <p>
            {report.repository} · {report.pullRequest.headBranch} →{" "}
            {report.pullRequest.baseBranch}
          </p>
          <a href={report.pullRequest.url} target="_blank" rel="noreferrer">
            Open pull request on GitHub
          </a>
          <h3>Review statistics</h3>
          <p>
            Changed: {report.statistics.changedFiles} · Eligible:{" "}
            {report.statistics.eligibleFiles} · Analyzed:{" "}
            {report.statistics.analyzedFiles} · Failed:{" "}
            {report.statistics.failedFiles} · AI findings:{" "}
            {report.statistics.totalFindings}
          </p>

          <h3>File reviews</h3>
          {report.files.map((file) => (
            <article key={file.filePath} style={panelStyle}>
              <h4>{file.filePath}</h4>
              {file.status === "failed" ? (
                <p>{file.error}</p>
              ) : (
                <>
                  <p>
                    Changes: +{file.additions} / -{file.deletions}
                  </p>
                  <h5>
                    Static analysis (
                    {file.staticAnalysis?.findings?.length ?? 0})
                  </h5>
                  {file.staticAnalysis?.findings?.map((finding, index) => (
                    <div key={`static-${index}`}>
                      <strong>
                        {finding.tool}: {finding.message}
                      </strong>
                      <p>
                        Line: {finding.line ?? "Not specified"} · Severity:{" "}
                        {finding.severity ?? "Not classified"}
                      </p>
                    </div>
                  ))}
                  <h5>Gemini AI review</h5>
                  <p>{file.aiReview?.overall_assessment}</p>
                  {file.aiReview?.findings?.map((finding, index) => (
                    <div key={`ai-${index}`}>
                      <strong>{finding.title}</strong>
                      <p>
                        Severity: {finding.severity} · Changed line:{" "}
                        {finding.line ?? "Not specified"}
                      </p>
                      <p>{finding.explanation}</p>
                      <p>Recommendation: {finding.recommendation}</p>
                    </div>
                  ))}
                </>
              )}
            </article>
          ))}

          <PublishReview pullRequestUrl={pullRequestUrl} report={report} />
        </section>
      )}
    </main>
  );
}
