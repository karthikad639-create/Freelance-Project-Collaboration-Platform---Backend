import express from "express";

import {
    registerUser,
    loginUser,
    getProfile
} from "../controllers/AuthController.js";

import AuthMiddleware from "../middleware/AuthMiddleware.js";

const router = express.Router();

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Get Profile
router.get("/profile", AuthMiddleware, getProfile);

export default router;