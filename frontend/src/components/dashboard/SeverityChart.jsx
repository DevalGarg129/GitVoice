import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#64748b"];

const SeverityChart = ({ severity = {} }) => {
  const data = [
    { name: "Critical", value: severity.critical || 0 },
    { name: "High", value: severity.high || 0 },
    { name: "Medium", value: severity.medium || 0 },
    { name: "Low", value: severity.low || 0 },
    { name: "Info", value: severity.info || 0 },
  ];

  return (
    <div className="dashboard-card">
      <h3>Finding Severity</h3>

      {data.every((item) => item.value === 0) ? (
        <p className="empty-state">No findings available yet.</p>
      ) : (
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label
              >
                {data.map((entry, index) => (
                  <Cell key={entry.name} fill={COLORS[index]} />
                ))}
              </Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default SeverityChart;
