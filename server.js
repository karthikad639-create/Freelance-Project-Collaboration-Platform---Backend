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
const allowedOrigins = [
    "http://localhost:5173",
    "https://freelance-project-collaboration-pla.vercel.app",
    "https://freelance-project-collaboration-platform-qvba46x8s-inovex7.vercel.app",
    process.env.FRONTEND_URL
].filter(Boolean);

const corsOptions = {
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS: " + origin));
        }
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204
};

app.use(cors(corsOptions));

app.use(express.json());


// DATABASE
connectDB();


// AUTHENTICATION ROUTES
app.use("/api/auth", AuthRoutes);

// USER ROUTES
app.use("/api/users", UserRoutes);

// PROJECT ROUTES
app.use("/api/projects", ProjectRoutes);

// APPLICATION ROUTES
app.use("/api/applications", ApplicationRoutes);

// TEAM ROUTES
app.use("/api/teams", TeamRoutes);

// TASK ROUTES
app.use("/api/tasks", TaskRoutes);

// PROGRESS ROUTES
app.use("/api/progress", ProgressRoutes);

// NOTIFICATION ROUTES
app.use("/api/notifications", NotificationRoutes);


// DEFAULT ROUTE
app.get("/", (req, res) => {
    res.send("Freelance Project Collaboration API Running Successfully!");
});


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});