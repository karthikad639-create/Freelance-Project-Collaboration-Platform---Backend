import mongoose from "mongoose";

import Team from "../models/Team.js";
import Project from "../models/Project.js";
import Application from "../models/Application.js";
import User from "../models/User.js";

// CREATE TEAM
export const createTeam = async (req, res) => {
    try {
        const { projectId, teamName, description } = req.body;

        if (!projectId || !teamName) {
            return res.status(400).json({
                message: "Project ID and Team Name are required"
            });
        }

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

        // Only project owner or admin can create a team
        if (
            project.owner.toString() !== req.user.id &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "Only the project owner can create a team"
            });
        }

        const existingTeam = await Team.findOne({
            project: projectId
        });

        if (existingTeam) {
            return res.status(400).json({
                message: "Team already exists for this project"
            });
        }

        const team = await Team.create({
            project: projectId,
            leader: project.owner,
            members: [project.owner],
            teamName,
            description
        });

        res.status(201).json({
            message: "Team Created Successfully",
            team
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// ADD TEAM MEMBER
export const addTeamMember = async (req, res) => {
    try {
        const { userId } = req.body;
        const { teamId } = req.params;

        if (!mongoose.isValidObjectId(teamId) ||
            !mongoose.isValidObjectId(userId)) {
            return res.status(400).json({
                message: "Invalid Team ID or User ID"
            });
        }

        const team = await Team.findById(teamId);

        if (!team) {
            return res.status(404).json({
                message: "Team Not Found"
            });
        }

        // Only leader or admin can add members
        if (
            team.leader.toString() !== req.user.id &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "Only the team leader can add members"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User Not Found"
            });
        }

        if (team.members.some(
            member => member.toString() === userId
        )) {
            return res.status(400).json({
                message: "User is already a team member"
            });
        }

        const project = await Project.findById(team.project);

        if (team.members.length >= project.teamSize) {
            return res.status(400).json({
                message: "Team has reached its maximum size"
            });
        }

        // User must have an accepted application
        const application = await Application.findOne({
            project: team.project,
            applicant: userId,
            status: "Accepted"
        });

        if (!application) {
            return res.status(400).json({
                message: "User must have an accepted application"
            });
        }

        team.members.push(userId);

        await team.save();

        res.status(200).json({
            message: "Team Member Added Successfully",
            team
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// GET TEAM BY PROJECT
export const getTeamByProject = async (req, res) => {
    try {
        const { projectId } = req.params;

        if (!mongoose.isValidObjectId(projectId)) {
            return res.status(400).json({
                message: "Invalid Project ID"
            });
        }

        const team = await Team.findOne({
            project: projectId
        })
        .populate("leader", "name email")
        .populate("members", "name email skills profileImage")
        .populate("project", "title category teamSize");

        if (!team) {
            return res.status(404).json({
                message: "Team Not Found"
            });
        }

        res.status(200).json({
            message: "Team Retrieved Successfully",
            team
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// GET MY TEAMS
export const getMyTeams = async (req, res) => {
    try {
        const teams = await Team.find({
            members: req.user.id
        })
        .populate("project", "title category status")
        .populate("leader", "name email")
        .populate("members", "name email");

        res.status(200).json({
            count: teams.length,
            teams
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// REMOVE TEAM MEMBER
export const removeTeamMember = async (req, res) => {
    try {
        const { teamId, userId } = req.params;

        if (
            !mongoose.isValidObjectId(teamId) ||
            !mongoose.isValidObjectId(userId)
        ) {
            return res.status(400).json({
                message: "Invalid Team ID or User ID"
            });
        }

        const team = await Team.findById(teamId);

        if (!team) {
            return res.status(404).json({
                message: "Team Not Found"
            });
        }

        // Only leader or admin can remove members
        if (
            team.leader.toString() !== req.user.id &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "Only the team leader can remove members"
            });
        }

        if (team.leader.toString() === userId) {
            return res.status(400).json({
                message: "Team leader cannot be removed"
            });
        }

        const memberExists = team.members.some(
            member => member.toString() === userId
        );

        if (!memberExists) {
            return res.status(404).json({
                message: "Team Member Not Found"
            });
        }

        team.members = team.members.filter(
            member => member.toString() !== userId
        );

        await team.save();

        res.status(200).json({
            message: "Team Member Removed Successfully",
            team
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};