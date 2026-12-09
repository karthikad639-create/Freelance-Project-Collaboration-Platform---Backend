import mongoose from "mongoose";

const teamSchema = new mongoose.Schema({

    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
        required: true,
        unique: true
    },

    leader: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    members: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ],

    teamName: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 50
    },

    description: {
        type: String,
        trim: true,
        maxlength: 300,
        default: ""
    }

}, {
    timestamps: true
});

const Team = mongoose.model("Team", teamSchema);

export default Team;