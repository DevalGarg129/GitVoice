import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const RepositoryChart = ({ repositories = [] }) => {
  const data = repositories.map((repo) => ({
    name: repo._id || "Unknown",
    reviews: repo.reviews || 0,
    findings: repo.findings || 0,
  }));

  return (
    <div className="dashboard-card">
      <h3>Top Repositories</h3>

      {data.length === 0 ? (
        <p className="empty-state">No repository data available.</p>
      ) : (
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="reviews" fill="#6366f1" name="Reviews" />
              <Bar dataKey="findings" fill="#14b8a6" name="Findings" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default RepositoryChart;
