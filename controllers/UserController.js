
import User from "../models/User.js";

// GET ALL USERS
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password");

        res.status(200).json({
            message: "Users Retrieved Successfully",
            count: users.length,
            users
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Get Users",
            error: error.message
        });
    }
};


// GET MY PROFILE
export const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User Not Found"
            });
        }

        res.status(200).json({
            message: "Profile Retrieved Successfully",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Get Profile",
            error: error.message
        });
    }
};


// GET USER BY ID
export const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User Not Found"
            });
        }

        res.status(200).json({
            message: "User Retrieved Successfully",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Get User",
            error: error.message
        });
    }
};


// UPDATE USER PROFILE
export const updateUser = async (req, res) => {
    try {
        const allowedFields = [
            "name",
            "phone",
            "bio",
            "skills",
            "github",
            "linkedin",
            "profileImage"
        ];

        const updateData = {};

        allowedFields.forEach((field) => {
            if (Object.hasOwn(req.body, field)) {
                updateData[field] = req.body[field];
            }
        });

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                message: "No Profile Details Provided"
            });
        }

        if (updateData.skills !== undefined &&
            !Array.isArray(updateData.skills)) {
            return res.status(400).json({
                message: "Skills Must Be an Array"
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { $set: updateData },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({
                message: "User Not Found"
            });
        }

        res.status(200).json({
            message: "Profile Updated Successfully",
            user: updatedUser
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Update Profile",
            error: error.message
        });
    }
};


// DELETE USER PROFILE
export const deleteUser = async (req, res) => {
    try {
        const deletedUser = await User.findByIdAndDelete(req.user.id);

        if (!deletedUser) {
            return res.status(404).json({
                message: "User Not Found"
            });
        }

        res.status(200).json({
            message: "User Deleted Successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Delete User",
            error: error.message
        });
    }
};


// SEARCH USERS BY SKILL
export const searchUsersBySkill = async (req, res) => {
    try {
        const skill = req.params.skill;

        const users = await User.find({
            skills: {
                $regex: skill,
                $options: "i"
            }
        }).select("-password");

        res.status(200).json({
            message: "Users Retrieved Successfully",
            count: users.length,
            users
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Search Users",
            error: error.message
        });
    }
};
