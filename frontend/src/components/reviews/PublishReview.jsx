import React, { useState } from "react";
import axios from "axios";

export default function PublishReview({ pullRequestUrl, report }) {
  const [selected, setSelected] = useState([]);
  const [publishing, setPublishing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const findings = report?.findings || [];

  function toggleFinding(index) {
    setSelected((previous) =>
      previous.includes(index)
        ? previous.filter((item) => item !== index)
        : [...previous, index],
    );
  }

  async function handlePublish() {
    if (selected.length === 0) {
      setError("Select at least one finding.");
      return;
    }

    const approved = window.confirm(
      `Publish ${selected.length} selected comments to GitHub?`,
    );

    if (!approved) return;

    try {
      setPublishing(true);
      setError("");
      setResult(null);

      const selectedFindings = selected.map((index) => {
        const finding = findings[index];

        return {
          filePath: finding.filePath,
          line: finding.line,
          title: finding.title,
          explanation: finding.explanation,
          recommendation: finding.recommendation,
          severity: finding.severity,
        };
      });

      const response = await axios.post("/api/publish-review/publish", {
        pullRequestUrl,
        reviewedHeadSha: report.pullRequest.headSha,
        selectedFindings,
        approved: true,
      });

      setResult(response.data.data);
      setSelected([]);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to publish review");
    } finally {
      setPublishing(false);
    }
  }

  return (
    <section>
      <h2>Approve GitHub Review Comments</h2>

      <p>
        Select the findings you want to publish. Only validated added lines can
        receive inline comments.
      </p>

      {findings.map((finding, index) => {
        const validLine = Number.isInteger(finding.line) && finding.line > 0;

        return (
          <article
            key={`${finding.filePath}-${finding.line}-${index}`}
            style={{
              border: "1px solid #888",
              borderRadius: 8,
              padding: 16,
              marginBottom: 12,
            }}
          >
            <label>
              <input
                type="checkbox"
                checked={selected.includes(index)}
                disabled={!validLine}
                onChange={() => toggleFinding(index)}
              />

              <strong>{finding.title}</strong>
            </label>

            <p>File: {finding.filePath}</p>
            <p>Line: {finding.line ?? "No valid line identified"}</p>
            <p>Severity: {finding.severity}</p>
            <p>{finding.explanation}</p>
            <p>Recommendation: {finding.recommendation}</p>

            {!validLine && (
              <p>
                This finding cannot be published as an inline comment because it
                has no valid line number.
              </p>
            )}
          </article>
        );
      })}

      <button
        onClick={handlePublish}
        disabled={publishing || selected.length === 0}
      >
        {publishing
          ? "Publishing..."
          : `Publish ${selected.length} Selected Comments`}
      </button>

      {error && <p role="alert">{error}</p>}

      {result && (
        <div>
          <h3>Review published successfully</h3>

          <p>Comments published: {result.publishedComments}</p>

          <a href={result.reviewUrl} target="_blank" rel="noreferrer">
            View GitHub Review
          </a>
        </div>
      )}
    </section>
  );
}
