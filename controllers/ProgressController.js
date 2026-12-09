import mongoose from "mongoose";
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import Team from "../models/Team.js";

// GET PROJECT PROGRESS
export const getProjectProgress = async (req, res) => {
    try {
        const { projectId } = req.params;

        // Validate Project ID
        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            return res.status(400).json({
                message: "Invalid Project ID"
            });
        }

        // Check whether project exists
        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                message: "Project Not Found"
            });
        }

        // Find project team
        const team = await Team.findOne({ project: projectId });

        if (!team) {
            return res.status(404).json({
                message: "Team Not Found"
            });
        }

        // Only team members and project owner/admin can view progress
        const isMember = team.members.some(
            member => member.toString() === req.user.id
        );

        const isOwner = project.owner.toString() === req.user.id;

        if (!isMember && !isOwner && req.user.role !== "admin") {
            return res.status(403).json({
                message: "You are not authorized to view project progress"
            });
        }

        // Get all project tasks
        const tasks = await Task.find({ project: projectId });

        const totalTasks = tasks.length;

        const completedTasks = tasks.filter(
            task => task.status === "Completed"
        ).length;

        const pendingTasks = tasks.filter(
            task => task.status === "Pending"
        ).length;

        const inProgressTasks = tasks.filter(
            task => task.status === "In Progress"
        ).length;

        // Calculate completion percentage
        const completionPercentage = totalTasks === 0
            ? 0
            : Math.round((completedTasks / totalTasks) * 100);

        res.status(200).json({
            message: "Project Progress Retrieved Successfully",
            project: {
                id: project._id,
                title: project.title
            },
            progress: {
                totalTasks,
                completedTasks,
                pendingTasks,
                inProgressTasks,
                completionPercentage: `${completionPercentage}%`
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Error Retrieving Project Progress",
            error: error.message
        });
    }
};