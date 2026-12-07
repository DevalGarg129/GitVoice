
from ..analyzers.complexity import analyze_complexity
from ..analyzers.static_analysis import analyze_static_code
from ..analyzers.security import analyze_security
from ..analyzers.duplication import detect_duplicates

from .gemini_service import review_code_with_gemini


def analyze_repository_code(source_code):

    complexity = analyze_complexity(source_code)

    static_findings = analyze_static_code(source_code)

    security_findings = analyze_security(source_code)

    duplicate_findings = detect_duplicates(source_code)

    all_findings = (
        static_findings
        + security_findings
        + duplicate_findings
    )

    static_report = {
        "complexity": complexity,
        "findings": all_findings,
        "summary": {
            "total_issues": len(all_findings),
            "static_issues": len(static_findings),
            "security_issues": len(security_findings),
            "duplicate_issues": len(duplicate_findings)
        }
    }

    ai_review = review_code_with_gemini(
        source_code,
        static_report
    )

    return {
        "static_analysis": static_report,
        "ai_review": ai_review
    }
