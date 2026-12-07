const axios = require("axios");

const github = axios.create({
  baseURL: "https://api.github.com",
  timeout: 20000,
  headers: {
    Accept: "application/vnd.github+json",
    ...(process.env.GITHUB_TOKEN && {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
    }),
  },
});

function parseGithubUrl(repositoryUrl) {
  let parsed;
  try {
    parsed = new URL(repositoryUrl);
  } catch (error) {
    throw new Error("Invalid Github repository URL");
  }

  if (
    parsed.hostname !== "github.com" ||
    !["https:", "http:"].includes(parsed.protocol)
  ) {
    throw new Error("Only Github Repository URLs are supported");
  }

  const parts = parsed.pathname.split("/").filter(Boolean);

  if (parts.length < 2) {
    throw new Error("Please provide a valid owner/repository URL");
  }

  return {
    owner: parts[0],
    repo: parts[1].replace(/\.git$/, ""),
  };
}

async function getRepositoryFiles(repositoryUrl) {
  const { owner, repo } = parseGithubUrl(repositoryUrl);
  const repositoryResponse = await github.get(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
  );

  const defaultBranch = repositoryResponse.data.default_branch;

  const treeResponse = await github.get(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees/${encodeURIComponent(defaultBranch)}`,
    {
      params: { recursive: 1 },
    },
  );

  if (treeResponse.data.truncated) {
    throw new Error("Repository is too large for this initial analyzer");
  }

  const files = treeResponse.data.tree
    .filter((item) => {
      return (
        item.type == "blob" && item.path.endsWith(".py") && item.size <= 100000
      );
    })
    .slice(0, 20);

  return {
    owner,
    repo,
    defaultBranch,
    files,
  };
}

async function downloadGithubFile(owner, repo, branch, filePath) {
  const encodedPath = filePath.split("/").map(encodeURIComponent).join("/");

  const url =
    `https://raw.githubusercontent.com/` +
    `${encodeURIComponent(owner)}/` +
    `${encodeURIComponent(repo)}/` +
    `${encodeURIComponent(branch)}/` +
    `${encodedPath}`;

  const fileResponse = await axios.get(url, {
    timeout: 20000,
    responseType: "text",
    maxContentLength: 1000000,
    maxBodyLength: 100000,
  });

  return fileResponse.data;
}

module.exports = { getRepositoryFiles, downloadGithubFile };
