
import express from "express";

import {
    createProject,
    getAllProjects,
    getProjectById,
    updateProject,
    deleteProject,
    searchProjects,
    getRecommendedProjects
} from "../controllers/ProjectController.js";

import AuthMiddleware from "../middleware/AuthMiddleware.js";

const router = express.Router();

// CREATE PROJECT
router.post("/", AuthMiddleware, createProject);

// SEARCH AND FILTER PROJECTS
router.get("/search", AuthMiddleware, searchProjects);

// GET RECOMMENDED PROJECTS
router.get("/recommended", AuthMiddleware, getRecommendedProjects);

// GET ALL PROJECTS
router.get("/", AuthMiddleware, getAllProjects);

// GET PROJECT BY ID
router.get("/:id", AuthMiddleware, getProjectById);

// UPDATE PROJECT
router.put("/:id", AuthMiddleware, updateProject);

// DELETE PROJECT
router.delete("/:id", AuthMiddleware, deleteProject);

export default router;
