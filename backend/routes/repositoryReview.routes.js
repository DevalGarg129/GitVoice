const express = require("express");
const {
  analyzeRepository,
} = require("../controllers/repositoryReview.Controller");

const router = express.Router();

router.post("/analyze", analyzeRepository);

module.exports = router;
