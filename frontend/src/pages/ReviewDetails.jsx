import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, GitPullRequest } from "lucide-react";

import { getReviewById } from "../services/reviewApi";
import SeverityBadge from "../components/review/SeverityBadge";
import FindingCard from "../components/review/FindingCard";

import "./ReviewDetails.css";

const ReviewDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadReview = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getReviewById(id);

        if (active) {
          setReview(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load this review.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadReview();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <div className="review-loading">Loading review details...</div>;
  }

  if (error || !review) {
    return (
      <div className="review-loading">
        <p>{error || "Review not found."}</p>

        <button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  const statistics = review.statistics || {};

  const findings = (review.files || []).flatMap((file) =>
    (file.findings || []).map((finding) => ({
      ...finding,
      filePath: finding.filePath || file.path,
    })),
  );

  return (
    <main className="review-details-page">
      <button className="back-button" onClick={() => navigate("/dashboard")}>
        <ArrowLeft size={17} />
        Back to Dashboard
      </button>

      <header className="review-details-header">
        <div>
          <span className="review-type">
            {review.reviewType === "pull_request"
              ? "PULL REQUEST REVIEW"
              : "REPOSITORY REVIEW"}
          </span>

          <h1>{review.repository?.fullName || "Unknown repository"}</h1>

          <p>{review.summary || "No overall assessment available."}</p>
        </div>

        <span className={`status ${review.status}`}>{review.status}</span>
      </header>

      <section className="review-overview">
        <div>
          <h2>{statistics.filesAnalyzed || 0}</h2>
          <span>Files analyzed</span>
        </div>

        <div>
          <h2>{statistics.totalFindings || 0}</h2>
          <span>Total findings</span>
        </div>

        <div>
          <h2>{statistics.critical || 0}</h2>
          <span>Critical</span>
        </div>

        <div>
          <h2>{statistics.high || 0}</h2>
          <span>High</span>
        </div>
      </section>

      {review.reviewType === "pull_request" && review.pullRequest?.url && (
        <a
          className="github-review-link"
          href={review.pullRequest.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <GitPullRequest size={17} />
          Open Pull Request
          <ExternalLink size={15} />
        </a>
      )}

      <section className="review-findings">
        <div className="findings-heading">
          <h2>Code Findings</h2>
          <span>{findings.length} findings</span>
        </div>

        {findings.length === 0 ? (
          <div className="no-findings">
            No findings were stored for this review.
          </div>
        ) : (
          findings.map((finding) => (
            <FindingCard
              key={
                finding._id ||
                `${finding.filePath}-${finding.line}-${finding.title}`
              }
              finding={finding}
            />
          ))
        )}
      </section>

      <section className="review-file-list">
        <h2>Analyzed Files</h2>

        {(review.files || []).map((file, index) => (
          <div className="review-file-row" key={`${file.path}-${index}`}>
            <span>{file.path || "Unknown file"}</span>
            <span>{(file.findings || []).length} findings</span>
          </div>
        ))}
      </section>
    </main>
  );
};

export default ReviewDetails;
