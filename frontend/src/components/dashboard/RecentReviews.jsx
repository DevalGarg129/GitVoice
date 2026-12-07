import { useNavigate } from "react-router-dom";

const RecentReviews = ({ reviews = [] }) => {
  const navigate = useNavigate();

  return (
    <div className="dashboard-card">
      <h3>Recent Reviews</h3>

      {reviews.length === 0 ? (
        <p className="empty-state">
          No reviews found. Analyze a repository or pull request first.
        </p>
      ) : (
        <div className="reviews-table-wrapper">
          <table className="reviews-table">
            <thead>
              <tr>
                <th>Repository</th>
                <th>Type</th>
                <th>Findings</th>
                <th>Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {reviews.map((review) => (
                <tr key={review._id}>
                  <td>{review.repository?.fullName || "Unknown"}</td>

                  <td>{review.reviewType}</td>

                  <td>{review.statistics?.totalFindings ?? 0}</td>

                  <td>
                    <span className={`status ${review.status}`}>
                      {review.status}
                    </span>
                  </td>

                  <td>{new Date(review.createdAt).toLocaleDateString()}</td>

                  <td>
                    <button
                      className="view-button"
                      onClick={() => navigate(`/reviews/${review._id}`)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default RecentReviews;
