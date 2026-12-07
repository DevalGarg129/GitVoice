const {
  getRepositoryFiles,
  downloadGithubFile,
} = require("./githubRepository.service");

const { analyzeCode } = require("./pythonEngine.service");

const reviewRepository = async (repositoryUrl) => {
  const repository = await getRepositoryFiles(repositoryUrl);

  if (repository.files.length === 0) {
    throw new Error("No Supported python files found");
  }

  const fileReports = [];

  for (const file of repository.files) {
    try {
      const sourceCode = await downloadGithubFile(
        repository.owner,
        repository.repo,
        repository.defaultBranch,
        file.path,
      );
      if (typeof sourceCode !== "string") {
        continue;
      }

      const analysis = await analyzeCode(sourceCode);
      fileReports.push({
        filePath: file.path,
        status: "analyzed",
        report: analysis.data,
      });
    } catch (error) {
      fileReports.push({
        filePath: file.path,
        status: "failed",
        error: "Unable to analyze this file",
      });
    }
  }

  const successfulReports = fileReports.filter(
    (item) => item.status === "analyzed",
  );

  const totalIssues = successfulReports.reduce((total, item) => {
    return (
      total +
      (item.report.static_analysis?.summary?.total_issues || 0) +
      (item.report.ai_review?.findings?.length || 0)
    );
  }, 0);

  return {
    repository: {
      owner: repository.owner,
      name: repository.repo,
      branch: repository.defaultBranch,
    },
    statistics: {
      filesDiscovered: repository.files.length,
      filesAnalyzed: successfulReports.length,
      filesFailed: fileReports.length - successfulReports.length,
      totalIssues,
    },
    files: fileReports,
  };
};

module.exports = { reviewRepository };
