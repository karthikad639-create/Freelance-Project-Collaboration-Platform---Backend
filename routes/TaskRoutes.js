import express from "express";

import {
    createTask,
    getProjectTasks,
    getMyTasks,
    updateTask,
    updateTaskStatus,
    deleteTask
} from "../controllers/TaskController.js";

import AuthMiddleware from "../middleware/AuthMiddleware.js";

const router = express.Router();

// CREATE TASK
router.post("/", AuthMiddleware, createTask);

// GET MY TASKS
router.get("/my", AuthMiddleware, getMyTasks);

// GET PROJECT TASKS
router.get("/project/:projectId", AuthMiddleware, getProjectTasks);

// EDIT TASK DETAILS
router.put("/:id", AuthMiddleware, updateTask);

// UPDATE TASK STATUS
router.put("/:id/status", AuthMiddleware, updateTaskStatus);

// DELETE TASK
router.delete("/:id", AuthMiddleware, deleteTask);

export default router;