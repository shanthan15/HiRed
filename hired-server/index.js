import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import UniversityModel from "./models/University.js";
import bcrypt from "bcrypt";
import session from "express-session";
import StudentModel from "./models/Students.js";
import path from "path";
import { fileURLToPath } from "url";
import nodemailer from "nodemailer";
import { resumeRoutes } from "./routes/resumeRoutes.js";
import {AdminRoute} from "./routes/AdminRoutes.js";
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
import multer from 'multer';
import ResumeModel from './models/Resume.js';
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

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

// Configure multer for file upload
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || 
        file.mimetype === 'application/msword' || 
        file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF and Word documents are allowed.'));
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});
import fs from 'fs';

const resumesDir = path.join(process.cwd(), 'resumes');
if (!fs.existsSync(resumesDir)) {
    fs.mkdirSync(resumesDir, { recursive: true });
}

const diskstorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, resumesDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, `resume-${uniqueSuffix}${ext}`);
    }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
  } else {
      cb(new Error('Only PDF and Word documents are allowed'), false);
  }
};
const diskupload = multer({ 
  storage: diskstorage,
  fileFilter,
  limits: {
      fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

dotenv.config();

const app = express();
const PORT = 3001;
const DBURL = process.env.DBURL;
const session_secret = process.env.SECRET_KEY;
const google_client_id = process.env.GOOGLE_CLIENT_ID;
const google_secret_key = process.env.GOOGLE_CLIENT_SECRET;
const FRONT_END_APP_URI = process.env.REACT_APP_FRONT_END_API_URL;
console.log(FRONT_END_APP_URI)
const BACK_END_APP_URI = process.env.REACT_APP_BACK_END_API_URL;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


// middlerwares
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
app.use('api/recruiters',recruiterAuthRoutes) // Existing recruiter routes

app.use('/api/recruiterinfo', recruiterroutes);  // New recruiter routes
app.use('/api/university/recruiterinfo', universityRecruiterRoutes);
// app.use('/api/university/jobs', universityRecruiterJobRoutes);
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

app.use(cors());

app.use('/student/jobs', verifyToken, JobRoutes); // Add verifyToken if you want JWT protected route

app.use('/notifications', verifyToken, NotificationRoutes);

app.listen(PORT, () => {
console.log(`Server is running on ${PORT}.`);
});

export default app;