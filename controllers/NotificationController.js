
import mongoose from "mongoose";
import Notification from "../models/Notification.js";

// GET MY NOTIFICATIONS
export const getMyNotifications = async (req, res) => {
    try {

        const notifications = await Notification.find({
            recipient: req.user.id
        })
            .populate("sender", "name email")
            .populate("relatedProject", "title")
            .populate("relatedTask", "title")
            .sort({ createdAt: -1 });

        const unreadCount = notifications.filter(
            notification => !notification.isRead
        ).length;

        res.status(200).json({
            message: "Notifications Retrieved Successfully",
            count: notifications.length,
            unreadCount,
            notifications
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Get Notifications",
            error: error.message
        });
    }
};


// MARK NOTIFICATION AS READ
export const markNotificationAsRead = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid Notification ID"
            });
        }

        const notification = await Notification.findOneAndUpdate(
            {
                _id: id,
                recipient: req.user.id
            },
            {
                isRead: true
            },
            {
                new: true
            }
        );

        if (!notification) {
            return res.status(404).json({
                message: "Notification Not Found"
            });
        }

        res.status(200).json({
            message: "Notification Marked As Read",
            notification
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Update Notification",
            error: error.message
        });
    }
};


// MARK ALL NOTIFICATIONS AS READ
export const markAllNotificationsAsRead = async (req, res) => {
    try {

        await Notification.updateMany(
            {
                recipient: req.user.id,
                isRead: false
            },
            {
                isRead: true
            }
        );

        res.status(200).json({
            message: "All Notifications Marked As Read"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Update Notifications",
            error: error.message
        });
    }
};


// DELETE NOTIFICATION
export const deleteNotification = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid Notification ID"
            });
        }

        const notification = await Notification.findOneAndDelete({
            _id: id,
            recipient: req.user.id
        });

        if (!notification) {
            return res.status(404).json({
                message: "Notification Not Found"
            });
        }

        res.status(200).json({
            message: "Notification Deleted Successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Delete Notification",
            error: error.message
        });
    }
};
