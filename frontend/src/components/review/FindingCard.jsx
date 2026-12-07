import { AlertTriangle, FileCode, Lightbulb, ShieldAlert } from "lucide-react";

import SeverityBadge from "./SeverityBadge";
import CodeBlock from "./CodeBlock";

const FindingCard = ({ finding }) => {
  return (
    <article className="finding-card">
      <div className="finding-header">
        <div>
          <h3>{finding.title || "Untitled finding"}</h3>

          <div className="finding-meta">
            <SeverityBadge severity={finding.severity} />

            <span>{finding.category || "General"}</span>

            {finding.confidence != null && (
              <span>Confidence: {finding.confidence}</span>
            )}
          </div>
        </div>

        <AlertTriangle size={20} />
      </div>

      {finding.filePath && (
        <div className="finding-file">
          <FileCode size={16} />

          <span>{finding.filePath}</span>

          {finding.line != null && <span>Line {finding.line}</span>}
        </div>
      )}

      {finding.explanation && (
        <section className="finding-section">
          <h4>
            <ShieldAlert size={16} />
            Explanation
          </h4>

          <p>{finding.explanation}</p>
        </section>
      )}

      {finding.impact && (
        <section className="finding-section">
          <h4>
            <AlertTriangle size={16} />
            Potential Impact
          </h4>

          <p>{finding.impact}</p>
        </section>
      )}

      {finding.recommendation && (
        <section className="finding-section">
          <h4>
            <Lightbulb size={16} />
            Recommendation
          </h4>

          <p>{finding.recommendation}</p>
        </section>
      )}

      {finding.suggestedCode && <CodeBlock code={finding.suggestedCode} />}
    </article>
  );
};

export default FindingCard;
