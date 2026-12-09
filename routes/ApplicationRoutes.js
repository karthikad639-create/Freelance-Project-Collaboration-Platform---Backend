import express from "express";

import {
    applyForProject,
    getProjectApplications,
    getMyApplications,
    updateApplicationStatus,
    withdrawApplication
} from "../controllers/ApplicationController.js";

import AuthMiddleware from "../middleware/AuthMiddleware.js";

const router = express.Router();

// APPLY FOR PROJECT
router.post("/", AuthMiddleware, applyForProject);

// GET MY APPLICATIONS
router.get("/my", AuthMiddleware, getMyApplications);

// GET APPLICATIONS FOR A PROJECT
router.get(
    "/project/:projectId",
    AuthMiddleware,
    getProjectApplications
);

// ACCEPT OR REJECT APPLICATION
router.put(
    "/:id/status",
    AuthMiddleware,
    updateApplicationStatus
);

// WITHDRAW APPLICATION
router.delete(
    "/:id",
    AuthMiddleware,
    withdrawApplication
);

export default router;