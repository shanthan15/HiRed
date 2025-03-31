import express from "express";
import cors from "cors";
import session from "express-session";
import path from "path";
import { fileURLToPath } from "url";
import nodemailer from "nodemailer";
import { resumeRoutes } from "./routes/resumeRoutes.js";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { createRequire } from 'module';
import {contactRoutes} from './routes/contactRoutes.js';
import recruiterAuthRoutes from './routes/recruiterAuthRoutes.js';
import accessRequestRoutes from './routes/accessRequestRoutes.js';
import recruiterJobRoutes from './routes/recruiterJobRoutes.js';
import recruiterroutes from './routes/RecruiterRoutes.js'
import universityAccessRequestRoutes from './routes/universityAccessRequestRoutes.js';
import universityRecruiterJobRoutes from "./routes/universityRecruiterJobRoutes.js";
import universityRecruiterRoutes from './routes/UniversityRecruiterRoutes.js';
import studentJobRoutes from './routes/studentJobRoutes.js';
import recruiterApplyJobRoutes from './routes/recruiterApplyJobRoutes.js'
import recruiterStudentRoutes from "./routes/RecruiterStudentRoutes.js";
import resumeUploadRoutes from './routes/resumeUploadRoutes.js';
import studentProfileRoutes from './routes/studentProfileRoutes.js';
import {AdminRoute} from "./routes/AdminRoutes.js";
import JobRoutes from './routes/JobRoutes.js'
import passport from "./config/passport.js";
import connectDB from "./config/database.js";
import authRoutes from "./routes/authRoutes.js";
import studentPasswordRoutes from "./routes/studentPasswordRoutes.js";
import universityPasswordRoutes from "./routes/universityPasswordRoutes.js";
import studentRoutes from "./routes/StudentRoutes.js";
import { verifyToken } from "./middleware/authMiddleware.js";
import NotificationRoutes from './routes/NotificationRoutes.js'
import UniversityRoutes from './routes/UniversityRoutes.js'
import UniversityLoginSignup from './routes/universityLoginSignupRoutes.js'
import fs from 'fs';
import config from "./utils/config.js";

const app = express();
const PORT = 3001;
const session_secret = config.SECRET_KEY;
const FRONT_END_APP_URI = config.FRONT_END_API_URL;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const resumesDir = path.join(process.cwd(), 'resumes');
if (!fs.existsSync(resumesDir)) {
    fs.mkdirSync(resumesDir, { recursive: true });
}

// covert the data to json format
app.use(express.json());
app.use(cors({
    origin: FRONT_END_APP_URI, // Allow frontend domain
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"] // Ensure Authorization is allowed
}));
app.use(session({ secret: session_secret, resave: false, saveUninitialized: true }));
app.use(passport.initialize());
app.use(passport.session());
app.use(express.static(path.join(__dirname, "../hired/build")));
app.use(cors());

// Connect to Database
connectDB();

// Routes
app.use(authRoutes);

app.use("/student-pwd-reset", studentPasswordRoutes);
app.use("/university-pwd-reset", universityPasswordRoutes);
app.use("/student", studentRoutes);
app.use("/university", UniversityLoginSignup);

app.use('/api/recruiters/auth', recruiterAuthRoutes);
app.use('/api/access-requests', accessRequestRoutes);
app.use('/api/recruiter/jobs', recruiterJobRoutes);
app.use('/api/recruiter/access-requests', accessRequestRoutes); 
app.use('api/recruiters',recruiterAuthRoutes);

app.use('/api/recruiterinfo', recruiterroutes);
app.use('/api/university/recruiterinfo', universityRecruiterRoutes);
app.use('/api/university/jobs', universityRecruiterJobRoutes);
app.use('/api/university/access-requests', universityAccessRequestRoutes);
app.use('/api/student/jobs', studentJobRoutes);
app.use('/api/recruiter-apply', recruiterApplyJobRoutes);
app.use("/api/recruiter", recruiterStudentRoutes);
app.use("/resumes", express.static(path.join(__dirname, "resumes")));
app.use('/universities', UniversityRoutes);
app.use('/', studentProfileRoutes);
app.use('/', resumeUploadRoutes);
// Logout
app.get("/logout", (req, res) => {
  req.logout(() => {
    res.redirect("/");
  });
});

// Resume Routes
app.use("/resumes", resumeRoutes);
app.use("/contact", contactRoutes);

//Admin route
app.use("/admin", AdminRoute);  
app.use('/student/jobs', verifyToken, JobRoutes); // Add verifyToken if you want JWT protected route
app.use('/notifications', verifyToken, NotificationRoutes);

app.listen(PORT, () => {
console.log(`Server is running on ${PORT}.`);
});

export default app;