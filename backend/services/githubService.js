const axios = require("axios");

const GITHUB_API = "https://api.github.com";
const githubClient = axios.create({
  baseURL: GITHUB_API,
  timeout: 20000,
  headers: {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  },
});

const requestConfig = (token) => {
  const apiToken =
    token || process.env.GITHUB_TOKEN || process.env.GITHUB_API_KEY;
  return {
    headers: apiToken ? { Authorization: `Bearer ${apiToken}` } : undefined,
  };
};

const parseRepoUrl = (value) => {
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error("Enter a valid GitHub repository URL");
  }

  if (parsed.hostname.toLowerCase() !== "github.com") {
    throw new Error("Only github.com repository URLs are supported");
  }

  const segments = parsed.pathname.split("/").filter(Boolean);
  if (segments.length !== 2) {
    throw new Error(
      "Use a repository URL in the form https://github.com/owner/repo",
    );
  }

  const owner = segments[0];
  const repo = segments[1].replace(/\.git$/i, "");
  if (!owner || !repo)
    throw new Error("GitHub owner and repository are required");

  return { owner, repo };
};

const get = async (path, token) => {
  try {
    const response = await githubClient.get(path, requestConfig(token));
    return response.data;
  } catch (error) {
    const status = error.response?.status;
    if (status === 404)
      throw new Error("Repository or requested GitHub resource was not found");
    if (status === 403 || status === 429)
      throw new Error(
        "GitHub API rate limit reached; try again later or provide a GitHub token",
      );
    if (status)
      throw new Error(`GitHub API request failed with status ${status}`);
    throw new Error("Could not connect to the GitHub API");
  }
};

const getOptional = async (path, token, fallback = []) => {
  try {
    return await get(path, token);
  } catch {
    return fallback;
  }
};

const fetchRepoData = async (owner, repo, token) => {
  const base = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const repoData = await get(base, token);
  const [languages, contribs, commits, issues, releases] = await Promise.all([
    getOptional(`${base}/languages`, token, {}),
    getOptional(`${base}/contributors?per_page=100`, token),
    getOptional(`${base}/commits?per_page=10`, token),
    getOptional(`${base}/issues?state=open&per_page=30`, token),
    getOptional(`${base}/releases?per_page=10`, token),
  ]);

  const totalBytes = Object.values(languages).reduce(
    (sum, bytes) => sum + bytes,
    0,
  );
  const langBreakdown = Object.entries(languages)
    .map(([name, bytes]) => ({
      name,
      bytes,
      pct: totalBytes ? Number(((bytes / totalBytes) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.bytes - a.bytes);

  return {
    repoData,
    langBreakdown,
    contribs: Array.isArray(contribs) ? contribs : [],
    commits: Array.isArray(commits) ? commits : [],
    issues: Array.isArray(issues)
      ? issues.filter((issue) => !issue.pull_request)
      : [],
    releases: Array.isArray(releases) ? releases : [],
  };
};

const fetchRepoTree = async (owner, repo, token) => {
  const base = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const repository = await get(base, token);
  const branch = encodeURIComponent(repository.default_branch);
  const tree = await get(`${base}/git/trees/${branch}?recursive=1`, token);
  if (tree.truncated)
    throw new Error("Repository tree is too large to retrieve in one request");
  return (tree.tree || [])
    .filter((entry) => entry.type === "blob")
    .map(({ path, sha, size }) => ({ path, sha, size }));
};

const fetchFileContent = async (owner, repo, filePath, token) => {
  const safePath = String(filePath)
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  const base = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const file = await get(`${base}/contents/${safePath}`, token);
  if (file.type !== "file" || !file.content)
    throw new Error("The requested path is not a readable file");
  if (file.encoding !== "base64")
    throw new Error("GitHub returned an unsupported file encoding");
  return Buffer.from(file.content, "base64").toString("utf8");
};

module.exports = {
  parseRepoUrl,
  fetchRepoData,
  fetchRepoTree,
  fetchFileContent,
};
