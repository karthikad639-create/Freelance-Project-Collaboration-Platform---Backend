import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

import AuthRoutes from "./routes/AuthRoutes.js";
import UserRoutes from "./routes/UserRoutes.js";
import ProjectRoutes from "./routes/ProjectRoutes.js";
import ApplicationRoutes from "./routes/ApplicationRoutes.js";
import TeamRoutes from "./routes/TeamRoutes.js";
import TaskRoutes from "./routes/TaskRoutes.js";
import ProgressRoutes from "./routes/ProgressRoutes.js";
import NotificationRoutes from "./routes/NotificationRoutes.js";

dotenv.config();

const app = express();


// CORS CONFIGURATION
const corsOptions = {
    origin: [
        "http://localhost:5173",
        "https://freelance-project-collaboration-pla.vercel.app"
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204
};

app.use(cors(corsOptions));

app.use(express.json());


// Database
connectDB();


// Authentication Routes
app.use("/api/auth", AuthRoutes);

// User Routes
app.use("/api/users", UserRoutes);

// Project Routes
app.use("/api/projects", ProjectRoutes);

// Application Routes
app.use("/api/applications", ApplicationRoutes);

// Team Routes
app.use("/api/teams", TeamRoutes);

// Task Routes
app.use("/api/tasks", TaskRoutes);

// Progress Routes
app.use("/api/progress", ProgressRoutes);

// Notification Routes
app.use("/api/notifications", NotificationRoutes);


// Default Route
app.get("/", (req, res) => {
    res.send("Freelance Project Collaboration API Running Successfully!");
});


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});