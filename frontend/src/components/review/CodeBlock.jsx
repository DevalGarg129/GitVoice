import { Copy, Check } from "lucide-react";
import { useState } from "react";

const CodeBlock = ({ code }) => {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code || "");
      setCopied(true);

      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error("Unable to copy code:", error);
    }
  };

  return (
    <div className="review-code-block">
      <div className="code-header">
        <span>Suggested Code</span>

        <button onClick={copyCode}>
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <pre>
        <code>{code || "No suggested code available."}</code>
      </pre>
    </div>
  );
};

export default CodeBlock;
