import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema({

    // Project for which the student is applying
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
        required: true
    },

    // Student who applied
    applicant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Application Message
    message: {
        type: String,
        required: true,
        trim: true,
        maxlength: 500
    },

    // Application Status
    status: {
        type: String,
        enum: ["Pending", "Accepted", "Rejected"],
        default: "Pending"
    }

}, {
    timestamps: true
});

// Prevent duplicate applications for the same project
applicationSchema.index(
    { project: 1, applicant: 1 },
    { unique: true }
);

const Application = mongoose.model(
    "Application",
    applicationSchema
);

export default Application;