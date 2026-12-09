
import express from "express";

import {
    getMyNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification
} from "../controllers/NotificationController.js";

import AuthMiddleware from "../middleware/AuthMiddleware.js";

const router = express.Router();

// GET MY NOTIFICATIONS
router.get("/", AuthMiddleware, getMyNotifications);

// MARK ALL NOTIFICATIONS AS READ
router.put("/read-all", AuthMiddleware, markAllNotificationsAsRead);

// MARK SINGLE NOTIFICATION AS READ
router.put("/:id/read", AuthMiddleware, markNotificationAsRead);

// DELETE NOTIFICATION
router.delete("/:id", AuthMiddleware, deleteNotification);

export default router;
