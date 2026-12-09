import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({

    // Project Title
    title: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 100
    },

    // Project Description
    description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1000
    },

    // Project Category
    category: {
        type: String,
        required: true,
        trim: true
    },

    // Technologies Used
    technologies: {
        type: [String],
        default: []
    },

    // Required Skills
    requiredSkills: {
        type: [String],
        default: []
    },

    // Required Team Size
    teamSize: {
        type: Number,
        required: true,
        min: 1,
        max: 20
    },

    // Project Owner
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Project Deadline
    deadline: {
        type: Date,
        required: true
    },

    // Project Status
    status: {
        type: String,
        enum: ["Open", "In Progress", "Completed", "Cancelled"],
        default: "Open"
    }

}, {
    timestamps: true
});

const Project = mongoose.model("Project", projectSchema);

export default Project;