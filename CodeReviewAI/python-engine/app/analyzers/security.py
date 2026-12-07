import json
import subprocess
import tempfile
import os


def analyze_security(source_code):

    findings = []

    with tempfile.TemporaryDirectory() as temp_dir:

        file_path = os.path.join(temp_dir, "sample.py")

        with open(file_path, "w", encoding="utf-8") as file:
            file.write(source_code)

        try:
            process = subprocess.run(
                [
                    "bandit",
                    "-f", "json",
                    "-q",
                    file_path
                ],
                capture_output=True,
                text=True,
                timeout=20
            )

            if process.stdout:

                data = json.loads(process.stdout)

                for issue in data.get("results", []):

                    findings.append({
                        "tool": "Bandit",
                        "rule": issue.get("test_id"),
                        "type": "Security",
                        "message": issue.get("issue_text"),
                        "line": issue.get("line_number"),
                        "severity": issue.get(
                            "issue_severity", "LOW"
                        ).lower(),
                        "confidence": issue.get(
                            "issue_confidence"
                        )
                    })

        except (subprocess.TimeoutExpired, json.JSONDecodeError):
            findings.append({
                "tool": "Bandit",
                "type": "Analyzer Error",
                "message": "Security analysis failed",
                "severity": "unknown"
            })

    return findings