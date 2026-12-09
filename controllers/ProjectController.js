import mongoose from "mongoose";
import Project from "../models/Project.js";
import User from "../models/User.js";

// CREATE PROJECT
export const createProject = async (req, res) => {
    try {

        const {
            title,
            description,
            category,
            technologies,
            requiredSkills,
            teamSize,
            deadline
        } = req.body;

        if (
            !title ||
            !description ||
            !category ||
            !teamSize ||
            !deadline
        ) {
            return res.status(400).json({
                message: "Please provide all required fields"
            });
        }

        const project = await Project.create({
            title,
            description,
            category,
            technologies,
            requiredSkills,
            teamSize,
            deadline,
            owner: req.user.id
        });

        res.status(201).json({
            message: "Project Created Successfully",
            project
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Create Project",
            error: error.message
        });
    }
};


// GET ALL PROJECTS
export const getAllProjects = async (req, res) => {
    try {

        const projects = await Project.find()
            .populate("owner", "name email");

        res.status(200).json({
            message: "Projects Retrieved Successfully",
            count: projects.length,
            projects
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Get Projects",
            error: error.message
        });
    }
};


// GET PROJECT BY ID
export const getProjectById = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid Project ID"
            });
        }

        const project = await Project.findById(id)
            .populate("owner", "name email");

        if (!project) {
            return res.status(404).json({
                message: "Project Not Found"
            });
        }

        res.status(200).json({
            message: "Project Retrieved Successfully",
            project
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Get Project",
            error: error.message
        });
    }
};


// UPDATE PROJECT
export const updateProject = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid Project ID"
            });
        }

        const project = await Project.findById(id);

        if (!project) {
            return res.status(404).json({
                message: "Project Not Found"
            });
        }

        if (
            project.owner.toString() !== req.user.id &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "You are not allowed to update this project"
            });
        }

        const allowedFields = [
            "title",
            "description",
            "category",
            "technologies",
            "requiredSkills",
            "teamSize",
            "deadline",
            "status"
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                project[field] = req.body[field];
            }
        });

        await project.save();

        res.status(200).json({
            message: "Project Updated Successfully",
            project
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Update Project",
            error: error.message
        });
    }
};


// DELETE PROJECT
export const deleteProject = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid Project ID"
            });
        }

        const project = await Project.findById(id);

        if (!project) {
            return res.status(404).json({
                message: "Project Not Found"
            });
        }

        if (
            project.owner.toString() !== req.user.id &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "You are not allowed to delete this project"
            });
        }

        await Project.findByIdAndDelete(id);

        res.status(200).json({
            message: "Project Deleted Successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Delete Project",
            error: error.message
        });
    }
};


// SEARCH AND FILTER PROJECTS
export const searchProjects = async (req, res) => {
    try {

        const {
            keyword,
            technology,
            skill,
            category,
            status
        } = req.query;

        const searchQuery = {};

        if (keyword) {
            const safeKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const regex = new RegExp(safeKeyword, "i");

            searchQuery.$or = [
                { title: regex },
                { description: regex },
                { category: regex },
                { technologies: regex },
                { requiredSkills: regex }
            ];
        }

        if (technology) {
            searchQuery.technologies = {
                $regex: technology.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                $options: "i"
            };
        }

        if (skill) {
            searchQuery.requiredSkills = {
                $regex: skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                $options: "i"
            };
        }

        if (category) {
            searchQuery.category = {
                $regex: category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                $options: "i"
            };
        }

        if (status) {
            searchQuery.status = status;
        }

        const projects = await Project.find(searchQuery)
            .populate("owner", "name email");

        res.status(200).json({
            message: "Projects Retrieved Successfully",
            count: projects.length,
            projects
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Search Projects",
            error: error.message
        });
    }
};


// GET RECOMMENDED PROJECTS BASED ON USER SKILLS
export const getRecommendedProjects = async (req, res) => {
    try {

        // Get logged-in user's skills
        const user = await User.findById(req.user.id)
            .select("skills");

        if (!user) {
            return res.status(404).json({
                message: "User Not Found"
            });
        }

        const userSkills = (user.skills || [])
            .map(skill => String(skill).trim().toLowerCase())
            .filter(Boolean);

        if (userSkills.length === 0) {
            return res.status(200).json({
                message: "Please add skills to your profile to get recommendations",
                count: 0,
                projects: []
            });
        }

        // Get open projects, excluding projects owned by the user
        const projects = await Project.find({
            status: "Open",
            owner: { $ne: req.user.id }
        }).populate("owner", "name email");

        // Compare project skills with user skills
        const recommendations = projects.map(project => {

            const projectSkills = [
                ...(project.requiredSkills || []),
                ...(project.technologies || [])
            ]
                .map(skill => String(skill).trim().toLowerCase())
                .filter(Boolean);

            const matchedSkills = [
                ...new Set(
                    projectSkills.filter(skill =>
                        userSkills.includes(skill)
                    )
                )
            ];

            return {
                ...project.toObject(),
                matchedSkills,
                matchCount: matchedSkills.length
            };

        })
        .filter(project => project.matchCount > 0)
        .sort((a, b) => b.matchCount - a.matchCount);

        res.status(200).json({
            message: "Recommended Projects Retrieved Successfully",
            userSkills,
            count: recommendations.length,
            projects: recommendations
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Get Recommended Projects",
            error: error.message
        });
    }
};