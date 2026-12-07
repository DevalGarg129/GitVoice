import express from "express";

import { publishApprovedReview } from "../controllers/publishReview.controller.js";

const router = express.Router();

router.post("/publish", publishApprovedReview);

export default router;
