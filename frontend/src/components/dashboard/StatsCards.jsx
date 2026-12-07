import { ScanSearch, FileCode, AlertTriangle, Github } from "lucide-react";

const StatsCards = ({ totals }) => {
  const cards = [
    {
      title: "Total Reviews",
      value: totals?.totalReviews ?? 0,
      icon: ScanSearch,
    },
    {
      title: "Files Analyzed",
      value: totals?.totalFiles ?? 0,
      icon: FileCode,
    },
    {
      title: "Total Findings",
      value: totals?.totalFindings ?? 0,
      icon: AlertTriangle,
    },
    {
      title: "Published Reviews",
      value: totals?.publishedReviews ?? 0,
      icon: Github,
    },
  ];

  return (
    <div className="stats-grid">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div className="stat-card" key={card.title}>
            <div className="stat-card-top">
              <span>{card.title}</span>
              <Icon size={21} />
            </div>

            <h2>{card.value.toLocaleString()}</h2>
          </div>
        );
      })}
    </div>
  );
};

export default StatsCards;
