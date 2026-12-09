import express from "express";

import {
    getProjectProgress
} from "../controllers/ProgressController.js";

import AuthMiddleware from "../middleware/AuthMiddleware.js";

const router = express.Router();

// Get Project Progress
router.get("/:projectId", AuthMiddleware, getProjectProgress);

export default router;