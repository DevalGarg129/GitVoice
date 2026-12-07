import json
import subprocess
import tempfile
import os


def analyze_static_code(source_code):

    findings = []

    with tempfile.TemporaryDirectory() as temp_dir:

        file_path = os.path.join(temp_dir, "sample.py")

        with open(file_path, "w", encoding="utf-8") as file:
            file.write(source_code)

        try:
            process = subprocess.run(
                [
                    "ruff",
                    "check",
                    "--output-format",
                    "json",
                    file_path
                ],
                capture_output=True,
                text=True,
                timeout=15
            )

            if process.stdout:
                issues = json.loads(process.stdout)

                for issue in issues:

                    findings.append({
                        "tool": "Ruff",
                        "rule": issue.get("code"),
                        "type": "Code Quality",
                        "message": issue.get("message"),
                        "line": issue.get("location", {}).get("row"),
                        "column": issue.get("location", {}).get("column"),
                        "severity": "medium"
                    })

        except (subprocess.TimeoutExpired, json.JSONDecodeError):
            findings.append({
                "tool": "Ruff",
                "type": "Analyzer Error",
                "message": "Ruff analysis failed",
                "severity": "unknown"
            })

    return findings