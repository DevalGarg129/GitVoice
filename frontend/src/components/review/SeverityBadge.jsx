const SeverityBadge = ({ severity }) => {
  const normalized = (severity || "info").toLowerCase();

  const allowed = ["critical", "high", "medium", "low", "info"];

  const value = allowed.includes(normalized) ? normalized : "info";

  return (
    <span className={`severity-badge severity-${value}`}>
      {value.toUpperCase()}
    </span>
  );
};

export default SeverityBadge;
