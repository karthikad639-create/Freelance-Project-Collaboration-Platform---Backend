
import express from "express";

import {
    getAllUsers,
    getMyProfile,
    getUserById,
    updateUser,
    deleteUser,
    searchUsersBySkill
} from "../controllers/UserController.js";

import AuthMiddleware from "../middleware/AuthMiddleware.js";

const router = express.Router();

// GET MY PROFILE
router.get("/profile", AuthMiddleware, getMyProfile);

// UPDATE MY PROFILE
router.put("/profile", AuthMiddleware, updateUser);

// DELETE MY PROFILE
router.delete("/profile", AuthMiddleware, deleteUser);

// SEARCH USERS BY SKILL
router.get("/skills/:skill", AuthMiddleware, searchUsersBySkill);

// GET ALL USERS
router.get("/", AuthMiddleware, getAllUsers);

// GET USER BY ID
router.get("/:id", AuthMiddleware, getUserById);

export default router;
