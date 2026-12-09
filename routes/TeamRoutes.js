import express from "express";

import {
    createTeam,
    addTeamMember,
    getTeamByProject,
    getMyTeams,
    removeTeamMember
} from "../controllers/TeamController.js";

import AuthMiddleware from "../middleware/AuthMiddleware.js";

const router = express.Router();

// Create Team
router.post("/", AuthMiddleware, createTeam);

// Get My Teams
router.get("/my", AuthMiddleware, getMyTeams);

// Get Team By Project
router.get("/project/:projectId", AuthMiddleware, getTeamByProject);

// Add Team Member
router.post("/:teamId/members", AuthMiddleware, addTeamMember);

// Remove Team Member
router.delete("/:teamId/members/:userId", AuthMiddleware, removeTeamMember);

export default router;