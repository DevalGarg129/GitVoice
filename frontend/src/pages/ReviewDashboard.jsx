import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

import { getReviewAnalytics, getReviewHistory } from "../services/reviewApi";

import StatsCards from "../components/dashboard/StatsCards";
import SeverityChart from "../components/dashboard/SeverityChart";
import RepositoryChart from "../components/dashboard/RepositoryChart";
import RecentReviews from "../components/dashboard/RecentReviews";
import RecurringIssues from "../components/dashboard/RecurringIssues";

import "./ReviewDashboard.css";

const ReviewDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [analyticsData, historyData] = await Promise.all([
        getReviewAnalytics(),
        getReviewHistory(1, 10),
      ]);

      setAnalytics(analyticsData);
      setReviews(historyData.reviews || []);
    } catch (err) {
      console.error("Dashboard loading error:", err);

      setError(err.response?.data?.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading CodeReview AI dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-error">
          <p>{error}</p>
          <button onClick={loadDashboard}>Try Again</button>
        </div>
      </div>
    );
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>CodeReview AI</h1>
          <p>
            Analyze code quality, track issues and monitor your GitHub reviews.
          </p>
        </div>

        <button className="refresh-button" onClick={loadDashboard}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      <StatsCards totals={analytics?.totals} />

      <section className="dashboard-charts">
        <SeverityChart severity={analytics?.severity} />
        <RepositoryChart repositories={analytics?.topRepositories} />
      </section>

      <RecurringIssues issues={analytics?.recurringIssues} />

      <RecentReviews reviews={reviews} />
    </main>
  );
};

export default ReviewDashboard;
