import mongoose from "mongoose";
import Application from "../models/Application.js";
import Project from "../models/Project.js";
import Notification from "../models/Notification.js";
import Team from "../models/Team.js";

// APPLY FOR PROJECT
export const applyForProject = async (req, res) => {
    try {
        const { projectId, message } = req.body;

        if (!projectId || !message) {
            return res.status(400).json({
                message: "Please provide project ID and application message"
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

        if (project.status !== "Open") {
            return res.status(400).json({
                message: "Applications are closed for this project"
            });
        }

        if (project.owner.toString() === req.user.id) {
            return res.status(400).json({
                message: "You cannot apply to your own project"
            });
        }

        const existingApplication = await Application.findOne({
            project: projectId,
            applicant: req.user.id
        });

        if (existingApplication) {
            return res.status(400).json({
                message: "You have already applied for this project"
            });
        }

        const application = await Application.create({
            project: projectId,
            applicant: req.user.id,
            message
        });

        // CREATE NOTIFICATION FOR PROJECT OWNER
        try {
            await Notification.create({
                recipient: project.owner,
                sender: req.user.id,
                type: "project_application",
                message: `You received a new application for "${project.title}".`,
                relatedProject: project._id
            });
        } catch (notificationError) {
            console.error("Application notification failed:", notificationError.message);
        }

        res.status(201).json({
            message: "Application Submitted Successfully",
            application
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                message: "You have already applied for this project"
            });
        }

        res.status(500).json({
            message: "Failed to Submit Application",
            error: error.message
        });
    }
};


// GET APPLICATIONS FOR A PROJECT
export const getProjectApplications = async (req, res) => {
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

        if (
            project.owner.toString() !== req.user.id &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "You are not allowed to view these applications"
            });
        }

        const applications = await Application.find({
            project: projectId
        })
            .populate("applicant", "name email skills profileImage")
            .populate("project", "title category");

        res.status(200).json({
            message: "Project Applications Retrieved Successfully",
            count: applications.length,
            applications
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Get Project Applications",
            error: error.message
        });
    }
};


// GET MY APPLICATIONS
export const getMyApplications = async (req, res) => {
    try {
        const applications = await Application.find({
            applicant: req.user.id
        })
            .populate("project", "title category deadline status owner")
            .populate("applicant", "name email");

        res.status(200).json({
            message: "My Applications Retrieved Successfully",
            count: applications.length,
            applications
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Get My Applications",
            error: error.message
        });
    }
};


// ACCEPT OR REJECT APPLICATION
export const updateApplicationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid Application ID"
            });
        }

        if (!["Accepted", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be Accepted or Rejected"
            });
        }

        const application = await Application.findById(id)
            .populate("project");

        if (!application) {
            return res.status(404).json({
                message: "Application Not Found"
            });
        }

        const project = application.project;

        if (
            project.owner.toString() !== req.user.id &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "You are not allowed to update this application"
            });
        }

        if (application.status !== "Pending") {
            return res.status(400).json({
                message: "This application has already been processed"
            });
        }

        // AUTOMATICALLY CREATE OR UPDATE TEAM WHEN APPLICATION IS ACCEPTED
        if (status === "Accepted") {

            let team = await Team.findOne({
                project: project._id
            });

            const applicantId = application.applicant.toString();
            const ownerId = project.owner.toString();

            const teamSize = Number(project.teamSize);

            if (!Number.isFinite(teamSize) || teamSize < 2) {
                return res.status(400).json({
                    message: "Project team size must be at least 2 to accept members"
                });
            }

            if (!team) {

                // Check whether the owner and applicant fit in the team
                if (teamSize < 2) {
                    return res.status(400).json({
                        message: "Team has reached its maximum size"
                    });
                }

                // CREATE NEW TEAM
                team = await Team.create({
                    project: project._id,
                    leader: project.owner,
                    members: [project.owner, application.applicant],
                    teamName: `${project.title} Team`.substring(0, 50),
                    description: `Team for ${project.title}`
                });

            } else {

                // ADD APPLICANT TO EXISTING TEAM
                const alreadyMember = team.members.some(
                    member => member.toString() === applicantId
                );

                if (!alreadyMember) {

                    if (team.members.length >= teamSize) {
                        return res.status(400).json({
                            message: "Team has reached its maximum size"
                        });
                    }

                    team.members.push(application.applicant);

                    await team.save();
                }
            }
        }

        // UPDATE APPLICATION STATUS
        application.status = status;

        await application.save();

        // CREATE NOTIFICATION FOR APPLICANT
        try {
            await Notification.create({
                recipient: application.applicant,
                sender: req.user.id,
                type: status === "Accepted"
                    ? "application_accepted"
                    : "application_rejected",
                message: `Your application for "${project.title}" has been ${status.toLowerCase()}.`,
                relatedProject: project._id
            });
        } catch (notificationError) {
            console.error("Application status notification failed:", notificationError.message);
        }

        res.status(200).json({
            message: status === "Accepted"
                ? "Application Accepted Successfully. Team Created or Updated."
                : "Application Rejected Successfully",
            application
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Update Application",
            error: error.message
        });
    }
};


// WITHDRAW MY APPLICATION
export const withdrawApplication = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid Application ID"
            });
        }

        const application = await Application.findOne({
            _id: id,
            applicant: req.user.id
        });

        if (!application) {
            return res.status(404).json({
                message: "Application Not Found"
            });
        }

        if (application.status !== "Pending") {
            return res.status(400).json({
                message: "Only pending applications can be withdrawn"
            });
        }

        await Application.findByIdAndDelete(id);

        res.status(200).json({
            message: "Application Withdrawn Successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Withdraw Application",
            error: error.message
        });
    }
};