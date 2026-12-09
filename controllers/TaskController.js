import mongoose from "mongoose";
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import Team from "../models/Team.js";
import User from "../models/User.js";

// CREATE TASK
export const createTask = async (req, res) => {
    try {
        const {
            title,
            description,
            projectId,
            teamId,
            assignedTo,
            priority,
            deadline
        } = req.body;

        if (
            !title ||
            !description ||
            !projectId ||
            !teamId ||
            !assignedTo ||
            !deadline
        ) {
            return res.status(400).json({
                message: "Please provide all required fields"
            });
        }

        if (
            !mongoose.isValidObjectId(projectId) ||
            !mongoose.isValidObjectId(teamId) ||
            !mongoose.isValidObjectId(assignedTo)
        ) {
            return res.status(400).json({
                message: "Invalid Project, Team or User ID"
            });
        }

        const project = await Project.findById(projectId);
        const team = await Team.findById(teamId);
        const user = await User.findById(assignedTo);

        if (!project || !team || !user) {
            return res.status(404).json({
                message: "Project, Team or User Not Found"
            });
        }

        if (
            project.owner.toString() !== req.user.id &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "Only the project owner can create tasks"
            });
        }

        if (team.project.toString() !== projectId) {
            return res.status(400).json({
                message: "Team does not belong to this project"
            });
        }

        const isMember = team.members.some(
            member => member.toString() === assignedTo
        );

        if (!isMember) {
            return res.status(400).json({
                message: "Assigned user is not a member of this team"
            });
        }

        const task = await Task.create({
            title,
            description,
            project: projectId,
            team: teamId,
            assignedTo,
            assignedBy: req.user.id,
            priority: priority || "Medium",
            deadline
        });

        res.status(201).json({
            message: "Task Created Successfully",
            task
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Create Task",
            error: error.message
        });
    }
};


// GET ALL TASKS FOR A PROJECT
export const getProjectTasks = async (req, res) => {
    try {
        const { projectId } = req.params;

        if (!mongoose.isValidObjectId(projectId)) {
            return res.status(400).json({
                message: "Invalid Project ID"
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                message: "Project Not Found"
            });
        }

        const team = await Team.findOne({ project: projectId });

        if (!team) {
            return res.status(404).json({
                message: "Team Not Found"
            });
        }

        const isMember = team.members.some(
            member => member.toString() === req.user.id
        );

        if (
            !isMember &&
            project.owner.toString() !== req.user.id &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "You are not allowed to view these tasks"
            });
        }

        const tasks = await Task.find({ project: projectId })
            .populate("assignedTo", "name email skills")
            .populate("assignedBy", "name email")
            .populate("project", "title category")
            .populate("team", "teamName");

        res.status(200).json({
            message: "Project Tasks Retrieved Successfully",
            count: tasks.length,
            tasks
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Get Project Tasks",
            error: error.message
        });
    }
};


// GET MY TASKS AND TASKS FROM PROJECTS I OWN
export const getMyTasks = async (req, res) => {
    try {
        const ownedProjects = await Project.find({
            owner: req.user.id
        }).select("_id");

        const projectIds = ownedProjects.map(project => project._id);

        const tasks = await Task.find({
            $or: [
                { assignedTo: req.user.id },
                { project: { $in: projectIds } }
            ]
        })
            .populate("project", "title category owner")
            .populate("assignedTo", "name email")
            .populate("assignedBy", "name email")
            .populate("team", "teamName");

        res.status(200).json({
            message: "My Tasks Retrieved Successfully",
            count: tasks.length,
            tasks
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Get My Tasks",
            error: error.message
        });
    }
};


// UPDATE TASK DETAILS
export const updateTask = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            title,
            description,
            assignedTo,
            priority,
            deadline
        } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid Task ID"
            });
        }

        const task = await Task.findById(id);

        if (!task) {
            return res.status(404).json({
                message: "Task Not Found"
            });
        }

        const project = await Project.findById(task.project);

        if (!project) {
            return res.status(404).json({
                message: "Project Not Found"
            });
        }

        // Only project owner or admin can edit task details
        if (
            project.owner.toString() !== req.user.id &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "Only the project owner can edit tasks"
            });
        }

        if (title !== undefined) {
            if (!title.trim()) {
                return res.status(400).json({
                    message: "Task title cannot be empty"
                });
            }

            task.title = title.trim();
        }

        if (description !== undefined) {
            task.description = description;
        }

        if (priority !== undefined) {
            if (!["Low", "Medium", "High"].includes(priority)) {
                return res.status(400).json({
                    message: "Invalid Task Priority"
                });
            }

            task.priority = priority;
        }

        if (deadline !== undefined) {
            if (isNaN(Date.parse(deadline))) {
                return res.status(400).json({
                    message: "Invalid Deadline"
                });
            }

            task.deadline = deadline;
        }

        if (assignedTo !== undefined) {
            if (!mongoose.isValidObjectId(assignedTo)) {
                return res.status(400).json({
                    message: "Invalid User ID"
                });
            }

            const user = await User.findById(assignedTo);

            if (!user) {
                return res.status(404).json({
                    message: "Assigned User Not Found"
                });
            }

            const team = await Team.findById(task.team);

            if (!team) {
                return res.status(404).json({
                    message: "Team Not Found"
                });
            }

            const isMember = team.members.some(
                member => member.toString() === assignedTo
            );

            if (!isMember) {
                return res.status(400).json({
                    message: "Assigned user is not a member of this team"
                });
            }

            task.assignedTo = assignedTo;
        }

        await task.save();

        const updatedTask = await Task.findById(id)
            .populate("project", "title category owner")
            .populate("assignedTo", "name email")
            .populate("assignedBy", "name email")
            .populate("team", "teamName");

        res.status(200).json({
            message: "Task Updated Successfully",
            task: updatedTask
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Update Task",
            error: error.message
        });
    }
};


// UPDATE TASK STATUS
export const updateTaskStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid Task ID"
            });
        }

        if (!["Pending", "In Progress", "Completed"].includes(status)) {
            return res.status(400).json({
                message: "Invalid Task Status"
            });
        }

        const task = await Task.findById(id);

        if (!task) {
            return res.status(404).json({
                message: "Task Not Found"
            });
        }

        const project = await Project.findById(task.project);

        if (!project) {
            return res.status(404).json({
                message: "Project Not Found"
            });
        }

        if (
            task.assignedTo.toString() !== req.user.id &&
            project.owner.toString() !== req.user.id &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "You are not allowed to update this task"
            });
        }

        task.status = status;

        await task.save();

        res.status(200).json({
            message: "Task Status Updated Successfully",
            task
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Update Task Status",
            error: error.message
        });
    }
};


// DELETE TASK
export const deleteTask = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid Task ID"
            });
        }

        const task = await Task.findById(id);

        if (!task) {
            return res.status(404).json({
                message: "Task Not Found"
            });
        }

        const project = await Project.findById(task.project);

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
                message: "Only the project owner can delete tasks"
            });
        }

        await Task.findByIdAndDelete(id);

        res.status(200).json({
            message: "Task Deleted Successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Delete Task",
            error: error.message
        });
    }
};