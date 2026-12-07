const NodeCache = require("node-cache");

const repoCache = new NodeCache({ stdTTL: 300, checkperiod: 60 });
const aiCache = new NodeCache({ stdTTL: 900, checkperiod: 120 });

const getCacheKey = (...parts) =>
  parts
    .map((part) =>
      String(part ?? "")
        .trim()
        .toLowerCase(),
    )
    .join(":");

module.exports = { repoCache, aiCache, getCacheKey };
