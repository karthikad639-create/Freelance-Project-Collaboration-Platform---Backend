
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({

    // User who receives the notification
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // User who triggered the notification
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    // Notification type
    type: {
        type: String,
        enum: [
            "project_application",
            "application_accepted",
            "application_rejected",
            "task_assigned",
            "task_status_updated",
            "team_invitation"
        ],
        required: true
    },

    // Notification message
    message: {
        type: String,
        required: true,
        trim: true
    },

    // Related project
    relatedProject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
        default: null
    },

    // Related task
    relatedTask: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Task",
        default: null
    },

    // Related team
    relatedTeam: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Team",
        default: null
    },

    // Read status
    isRead: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true
});

// Improve notification retrieval performance
notificationSchema.index({
    recipient: 1,
    isRead: 1,
    createdAt: -1
});

const Notification = mongoose.model(
    "Notification",
    notificationSchema
);

export default Notification;
