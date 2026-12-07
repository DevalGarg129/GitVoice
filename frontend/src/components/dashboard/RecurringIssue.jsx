const RecurringIssues = ({ issues = [] }) => {
  return (
    <div className="dashboard-card">
      <h3>Recurring Code Issues</h3>

      {issues.length === 0 ? (
        <p className="empty-state">No recurring issues detected yet.</p>
      ) : (
        <div className="issues-list">
          {issues.map((issue, index) => (
            <div className="issue-row" key={index}>
              <div>
                <strong>{issue._id}</strong>
                <span>Severity: {issue.severity || "info"}</span>
              </div>

              <span className="issue-count">
                {issue.occurrences} occurrences
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecurringIssues;
