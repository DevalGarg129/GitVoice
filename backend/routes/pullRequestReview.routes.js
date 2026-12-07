const express = require("express");
const {
  analyzePullRequest,
} = require("../controllers/pullRequestReview.controller");

const router = express.Router();
router.post("/analyze", analyzePullRequest);

module.exports = router;
