const axios = require("axios");

const github = axios.create({
  baseURL: "https://api.github.com",
  timeout: 20000,
  headers: {
    Accept: "application/vnd.github+json",
    ...((process.env.GITHUB_TOKEN || process.env.GITHUB_API_KEY) && {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN || process.env.GITHUB_API_KEY}`,
    }),
  },
});

const python = axios.create({
  baseURL: process.env.PYTHON_ENGINE_URL || "http://localhost:8001",
  timeout: 120000,
});

function parsePullRequestUrl(value) {
  let url;

  try {
    url = new URL(value);
  } catch {
    throw new Error("Invalid GitHub pull request URL");
  }

  if (
    url.hostname !== "github.com" ||
    !["https:", "http:"].includes(url.protocol)
  ) {
    throw new Error("Only GitHub pull request URLs are supported");
  }

  const match = url.pathname.match(/^\/([^/]+)\/([^/]+)\/pull\/(\d+)\/?$/);

  if (!match) {
    throw new Error("URL must look like github.com/owner/repo/pull/123");
  }

  return {
    owner: match[1],
    repo: match[2].replace(/\.git$/, ""),
    pullNumber: Number(match[3]),
  };
}

async function getPullRequestDetails(owner, repo, number) {
  const response = await github.get(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/pulls/${number}`,
  );

  return response.data;
}

async function getChangedFiles(owner, repo, number) {
  const response = await github.get(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/pulls/${number}/files`,
    {
      params: {
        per_page: 100,
        page: 1,
      },
    },
  );

  return response.data;
}

async function downloadFileAtCommit(owner, repo, path, commitSha) {
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");

  const response = await github.get(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}`,
    {
      params: { ref: commitSha },
    },
  );

  if (response.data.encoding !== "base64") {
    throw new Error("Unsupported GitHub file encoding");
  }

  return Buffer.from(
    response.data.content.replace(/\n/g, ""),
    "base64",
  ).toString("utf8");
}

async function reviewPullRequest(pullRequestUrl) {
  const { owner, repo, pullNumber } = parsePullRequestUrl(pullRequestUrl);

  const pull = await getPullRequestDetails(owner, repo, pullNumber);

  const changedFiles = await getChangedFiles(owner, repo, pullNumber);

  const eligibleFiles = changedFiles
    .filter(
      (file) =>
        file.filename.endsWith(".py") &&
        file.patch &&
        file.status !== "removed" &&
        file.changes <= 500 &&
        file.size !== 0,
    )
    .slice(0, 20);

  const reports = [];

  for (const file of eligibleFiles) {
    try {
      const sourceCode = await downloadFileAtCommit(
        owner,
        repo,
        file.filename,
        pull.head.sha,
      );

      if (sourceCode.length > 200000) {
        throw new Error("File exceeds analysis limit");
      }

      const response = await python.post("/analyze-diff", {
        file_path: file.filename,
        patch: file.patch,
        source_code: sourceCode,
      });

      reports.push({
        filePath: file.filename,
        status: "analyzed",
        additions: file.additions,
        deletions: file.deletions,
        staticAnalysis: response.data.data.static_analysis,
        aiReview: response.data.data.ai_review,
        findings: response.data.data.ai_review.findings,
      });
    } catch (error) {
      reports.push({
        filePath: file.filename,
        status: "failed",
        error: "Unable to review this file",
      });
    }
  }

  const findings = reports
    .filter((report) => report.status === "analyzed")
    .flatMap((report) =>
      report.findings.map((finding) => ({
        ...finding,
        filePath: report.filePath,
      })),
    );

  return {
    repository: `${owner}/${repo}`,
    pullRequest: {
      number: pullNumber,
      title: pull.title,
      state: pull.state,
      url: pull.html_url,
      headBranch: pull.head.ref,
      baseBranch: pull.base.ref,
      headSha: pull.head.sha,
    },
    statistics: {
      changedFiles: changedFiles.length,
      eligibleFiles: eligibleFiles.length,
      analyzedFiles: reports.filter((report) => report.status === "analyzed")
        .length,
      failedFiles: reports.filter((report) => report.status === "failed")
        .length,
      totalFindings: findings.length,
    },
    files: reports,
    findings,
  };
}

module.exports = { reviewPullRequest };
