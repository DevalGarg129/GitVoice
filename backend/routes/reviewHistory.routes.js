import express from "express";

import {
  getHistory,
  getHistoryById,
  getAnalytics,
} from "../controllers/reviewHistory.controller.js";

// Replace this import with your actual authentication middleware.
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", protect, getHistory);
router.get("/analytics", protect, getAnalytics);
router.get("/:id", protect, getHistoryById);

export default router;
