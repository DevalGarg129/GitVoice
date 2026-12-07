import logging

from fastapi import FastAPI, HTTPException

from .services.request import CodeRequest
from .services.analysis_service import analyze_repository_code

from .schemas.pr_request import PullRequestFileRequest
from .services.pr_review_service import review_pull_request_file
from .analyzers.complexity import analyze_complexity
from .analyzers.static_analysis import analyze_static_code
from .analyzers.security import analyze_security
from .analyzers.duplication import detect_duplicates

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


app = FastAPI(
    title="CodeReview AI",
    description="AI-powered code analysis engine",
    version="3.0.0"
)


@app.get("/health")
def health():

    return {
        "status": "running",
        "service": "CodeReview AI Engine",
        "version": "2.0.0"
    }


@app.post("/analyze")
def analyze(request: CodeRequest):
    try:
        result = analyze_repository_code(request.source_code)
        return {
            "success": True,
            "data": result
        }
    except Exception:
        logger.exception("Code analysis failed")
        raise HTTPException(
            status_code=500,
            detail="Code analysis failed. Please try again."
        )

@app.post("/analyze-diff")
def analyze_pull_request_file(request: PullRequestFileRequest):
    try:
        source_code = request.source_code
        complexity = analyze_complexity(source_code)
        static_findings = analyze_static_code(source_code)
        security_findings = analyze_security(source_code)
        duplicate_findings = detect_duplicates(source_code)
        static_report = {
            "complexity": complexity,
            "findings": static_findings + security_findings + duplicate_findings,
        }
        ai_review = review_pull_request_file(
            request.file_path,
            request.patch,
            source_code,
        )

        return {
            "success": True,
            "data": {
                "file_path": request.file_path,
                "static_analysis": static_report,
                "ai_review": ai_review,
            },
        }
    except Exception:
        logger.exception("Pull request review failed")
        raise HTTPException(
            status_code=500,
            detail="Pull Request Review Failed"
        )