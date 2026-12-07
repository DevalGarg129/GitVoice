const express = require("express");

const { reviewCode } = require("../controllers/codeReview.controller");

const router = express.Router();

router.post("/analyze", reviewCode);

module.exports = router;
