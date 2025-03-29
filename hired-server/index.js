import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import UniversityModel from "./models/University.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import session from "express-session";
import passport from "passport";
import StudentModel from "./models/Students.js";
import path from "path";
import { fileURLToPath } from "url";
import nodemailer from "nodemailer";
import { request } from "http";
import { error } from "console";
import JobModel from "./models/Job.js";
import { resumeRoutes } from "./routes/resumeRoutes.js";
import AdminModel from './models/Admin.js';
import RecruiterModel from './models/Recruiter.js';
import {AdminRoute} from "./routes/AdminRoutes.js";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { getNotificationsForUser, createJobNotifications, markNotificationAsRead } from './service/notificationservice.js';
import { createRequire } from 'module';
import {contactRoutes} from './routes/contactRoutes.js';
import recruiterAuthRoutes from './routes/recruiterAuthRoutes.js';
import accessRequestRoutes from './routes/accessRequestRoutes.js';
import recruiterJobRoutes from './routes/recruiterJobRoutes.js';
import recruiterroutes from './routes/RecruiterRoutes.js'
import universityAccessRequestRoutes from './routes/universityAccessRequestRoutes.js';
import universityRecruiterJobRoutes from './routes/universityRecruiterJobRoutes.js';
import universityRecruiterRoutes from './routes/UniversityRecruiterRoutes.js';
import studentJobRoutes from './routes/studentJobRoutes.js';
import recruiterApplyJobRoutes from './routes/recruiterApplyJobRoutes.js'
import recruiterStudentRoutes from "./routes/RecruiterStudentRoutes.js";

import multer from 'multer';
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');
import ResumeModel from './models/Resume.js';
import JobRoutes from './routes/JobRoutes.js'
import NotificationRoutes from './routes/NotificationRoutes.js'
import UniversityRoutes from './routes/UniversityRoutes.js'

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

// Serialize and Deserialize user
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

passport.use(
  "university",
  new GoogleStrategy(
    {
      clientID: google_client_id,
      clientSecret: google_secret_key,
      callbackURL: "/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await UniversityModel.findOne({
          email: profile.emails[0].value,
        });

        if (!user) {
          user = await UniversityModel.create({
            name: profile.displayName,
            email: profile.emails[0].value,
            googleId: profile.id,
            password: null,
          });
        }

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

// Google OAuth Strategy for Student
passport.use(
  "student",
  new GoogleStrategy(
    {
      clientID: google_client_id,
      clientSecret: google_secret_key,
      callbackURL: "/student/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await StudentModel.findOne({
          email: profile.emails[0].value,
        });

        if (!user) {
          user = await StudentModel.create({
            name: profile.displayName,
            email: profile.emails[0].value,
            googleId: profile.id,
            password: null,
          });
        }

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

// Middleware for authentication
const verifyToken = (req, res, next) => {
    console.log("Headers received:", req.headers); // Debugging

    let token = req.headers["authorization"];

    console.log("Extracted Token:", token); // Debugging

    if (!token || !token.startsWith("Bearer ")) {
        return res.status(403).json({ message: "Access denied, no token provided" });
    }

    token = token.split(" ")[1]; // Extract token after "Bearer "

    jwt.verify(token, process.env.SECRET_KEY, (err, decoded) => {
        if (err) {
            return res.status(401).json({ message: "Invalid token" });
        }
        req.user = decoded;
        next();
    });
};

// create connection
mongoose
  .connect(DBURL)
  .then(() => {
    console.log("Connected to MongoDB successfully!");
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });

// logic to send email
var transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL,
    pass: process.env.PASSWORD,
  },
});

app.use('/api/recruiters/auth', recruiterAuthRoutes);
app.use('/api/access-requests', accessRequestRoutes);
app.use('/api/recruiter/jobs', recruiterJobRoutes);
app.use('/api/recruiter/access-requests', accessRequestRoutes); 
app.use('api/recruiters',recruiterAuthRoutes) // Existing recruiter routes

app.use('/api/recruiterinfo', recruiterroutes);  // New recruiter routes
app.use('/api/university/recruiterinfo', universityRecruiterRoutes);
app.use('/api/university/jobs', universityRecruiterJobRoutes);
app.use('/api/university/access-requests', universityAccessRequestRoutes);
app.use('/api/student/jobs', studentJobRoutes);
app.use('/api/recruiter-apply', recruiterApplyJobRoutes);
app.use("/api/recruiter", recruiterStudentRoutes);
app.use("/resumes", express.static(path.join(__dirname, "resumes")));


// Google Auth Route
app.get(
  "/auth/google",
  passport.authenticate("university", { scope: ["profile", "email"] })
);

app.get(
  "/student/auth/google",
  passport.authenticate("student", { scope: ["profile", "email"] })
);

app.get('/auth/google/callback', 
  passport.authenticate('university', { failureRedirect: '/' }),
  async (req, res) => {
      console.log("User from Google Auth:", req.user);
      if (!req.user) {
          return res.status(401).json({ message: "Google authentication failed" });
      }
      // Generate JWT token
      const token = jwt.sign({ id: req.user._id, email: req.user.email }, process.env.SECRET_KEY, { expiresIn: "1h" });
      res.redirect(`${FRONT_END_APP_URI}/dashboard?token=${token}`);
  }
);


app.get('/student/auth/google/callback', 
  passport.authenticate('student', { failureRedirect: '/' }),
  async (req, res) => {
      console.log("User from Google Auth:", req.user);
      if (!req.user) {
          return res.status(401).json({ message: "Google authentication failed" });
      }
      // Generate JWT token
      const token = jwt.sign({ id: req.user._id, email: req.user.email }, process.env.SECRET_KEY, { expiresIn: "1h" });
      res.redirect(`${FRONT_END_APP_URI}/student-dashboard?token=${token}`);
  }
);

app.post("/reset-password", async (req, res) => {
  const token = req.body.token || req.query.token;
  const { newPassword } = req.body;

  if (!token) {
    return res.status(400).json({ message: "Token is required" });
  }

  try {
    // Verify the token
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    const userEmail = decoded.email;

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update the password in the database
    await StudentModel.findOneAndUpdate(
      { email: userEmail },
      { password: hashedPassword }
    );

    res.json({ message: "Password has been reset successfully!" });
  } catch (error) {
    console.error("Error resetting password:", error);
    res.status(400).json({ message: "Invalid or expired token" });
  }
});

app.get("/forget-password", (req, res) => {
  res.sendFile(path.join(__dirname, "../hired/build", "index.html"));
});

app.post("/forget-password", async (req, res) => {
  const {email} = req.body;
  console.log(email)
  try{
      const student = await StudentModel.findOne({email: email});
      if(!student){
          return res.status(404).json({
              message: "The email ID is not registered with us!"
          });
      }

      const token = jwt.sign({
          email: student.email
      }, process.env.SECRET_KEY, {expiresIn: "15m"});

      // sending an email logic
      var mailOptions = {
          from: process.env.EMAIL,
          to: email,
          subject: 'OTP for password reset',
          text: `You can reset the password at ${FRONT_END_APP_URI}/reset-password?token=${token}`
      };

      transporter.sendMail(mailOptions, function(error, info){
          if(error){
              console.log(error);
          } else {
              res.status(200).json({
                  message: "A recovery email has been sent to your email."
              });
          }
      }); 
  } catch (error) {
      console.log("Error in password:", error);
      res.status(500).json({
          message: "Internal Server Error"
      })
  }
});


app.get("/resetpassword", verifyToken, (req, res) => {
  res.sendFile(path.join(__dirname, "../hired/build", "index.html"));
});

app.post("/resetpassword", async (req, res) => {
  const token = req.body.token || req.query.token;
  const { newPassword } = req.body;

  if (!token) {
    return res.status(400).json({ message: "Token is required" });
  }

  try {
    // Verify the token
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    const userEmail = decoded.email;

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update the password in the database
    await UniversityModel.findOneAndUpdate(
      { email: userEmail },
      { password: hashedPassword }
    );

    res.json({ message: "Password has been reset successfully!" });
  } catch (error) {
    console.error("Error resetting password:", error);
    res.status(400).json({ message: "Invalid or expired token" });
  }
});
app.post("/university-reset-password", async (req, res) => {
  const {email} = req.body;
  try{
      const user = await UniversityModel.findOne({email: email});
      if(!user){
          return res.status(404).json({
              message: "The email ID is not registered with us!"
          });
      }

      const token = jwt.sign({
          email: user.email
      }, process.env.SECRET_KEY, {expiresIn: "15m"});

      // sending an email logic
      var mailOptions = {
          from: process.env.EMAIL,
          to: email,
          subject: 'Link for reset password',
          text: `You can reset the password at ${FRONT_END_APP_URI}/resetpassword?token=${token}`
      };

      transporter.sendMail(mailOptions, function(error, info){
          if(error){
              console.log(error);
          } else {
              res.status(200).json({
                  message: "A recovery code has been sent to your email."
              });
          }
      }); 
  } catch (error) {
      console.log("Error in password:", error);
      res.status(500).json({
          message: "Internal Server Error"
      })
  }
});

app.post("/university-signup", async (req, res) => {
  try {
      const {name, email, password, universityId} = req.body;

      const isAlreadyRegistered = await UniversityModel.findOne({ email });
      if(isAlreadyRegistered){
          return res.status(400).json({
              message: "Email already registered!"
          });
      }

      // Hash Password before saving
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // const university = await UniversityModel.create(req.body);

      const university = new UniversityModel({name, email, password: hashedPassword , university:universityId});
      await university.save();

      // Generate JWT token for the newly registered university
      const token = jwt.sign(
          { id: university._id, email: university.email },
          process.env.SECRET_KEY, // Ensure SECRET_KEY is set in your .env file
          { expiresIn: "1h" }
      );

      res.json({ 
          message: "University registered successfully!", 
          university, 
          token 
      });
  } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error signing up", error: err.message });
  }
});

// University Login (Verify password using bcrypt)
app.post("/university-login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await UniversityModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Compare entered password with hashed password in DB
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log("Password is not matching!");
      return res.status(401).json({ message: "Incorrect password" });
    }

    console.log("Password is matching!");

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.SECRET_KEY,
      {
        expiresIn: "1h",
      }
    );
    res.json({ message: "Login successful", token, user });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/student-signup", async (req, res) => {
  try {
    // const name = req.body.name;
    // const password = req.body.password;
    // const email = req.body.email;

    const {name, password, email, universityId} = req.body;

    const isAlreadyRegistered = await StudentModel.findOne({ email });

    if (isAlreadyRegistered) {
      return res.status(400).json({
        message: "Email already registered!",
      });
    }

    // Find the university by ID (using universityId)
    const university = await UniversityModel.findById(universityId);
    console.log("Found university:", university);

    if (!university) {
      return res.status(400).json({
        message: "University not found!",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const student = new StudentModel({
      name,
      email,
      password: hashedPassword,
      university: university._id, // Referencing the _id from database now
    });

    await student.save();

    const token = jwt.sign(
      {
        id: student._id,
        email: student.email,
      },
      process.env.SECRET_KEY,
      {
        expiresIn: "1h",
      }
    );

    res.json({
      message: "Student registered successfully!",
      student,
      token,
    });
  } catch (err) {
    console.log(err);
    res.status(
      500,
      json({
      message: "Error signing up",
      error: err.message,
    })
    );
  }
});

app.post("/student-login", async (req, res) => {
  const email = req.body.email;
  const password = req.body.password;

  try {
    const user = await StudentModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found!" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log("Password is not matching!");
      return res.status(401).json({ message: "Incorrect password" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.SECRET_KEY,
      {
        expiresIn: "1h",
      }
    );

    res.json({ message: "Login successful", token, user });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// app.get('/universities', async (req, res) => {
//   try {
//       const universities = await UniversityModel.find({}, 'name'); // Fetch only name and id (implicitly)
//       const universitiesWithId = universities.map(university => ({
//           id: university._id,  // Mongoose uses _id by default
//           name: university.name,
//       }));
//       res.json(universitiesWithId);
//   } catch (error) {
//       console.error("Error fetching universities:", error);
//       res.status(500).json({ message: 'Failed to fetch universities' });
//   }
// });

app.use('/universities', UniversityRoutes); // No token required

// GET all jobs (Protected Route)
// app.get("/jobs", verifyToken, async (req, res) => {
//   try {
//     const jobs = await JobModel.find();
//     res.json(jobs);
//   } catch (err) {
//     console.error(err);
//     res
//       .status(500)
//       .json({ message: "Error fetching jobs", error: err.message });
//   }
// });

// // GET a specific job by ID (Protected Route)
// app.get("/jobs/:id", verifyToken, async (req, res) => {
//   try {
//     const job = await JobModel.findById(req.params.id);
//     if (!job) {
//       return res.status(404).json({ message: "Job not found" });
//     }
//     res.json(job);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Error fetching job", error: err.message });
//   }
// });

// // POST a new job (Protected Route)
// app.post("/createjobs", verifyToken, async (req, res) => {
//   try {
//     const { universityName, ...jobDetails } = req.body;

//     let universityId = null;

//     if (universityName) {
//       const university = await UniversityModel.findOne({ name: universityName });

//       if (!university) {
//         return res.status(400).json({ message: "University not found!" });
//       }

//       universityId = university._id;
//     }

//     const newJob = new JobModel({
//       ...jobDetails,
//       university: universityId,
//     });

//     const savedJob = await newJob.save();

//     console.log("universityId:", universityId);
//     console.log("universityName:", universityName);
//     console.log("savedJob._id:", savedJob._id);

//     //  --- START:  Notification Logic ---
//     console.log("About to call createJobNotifications..."); // Add this line
//     try {
//       await createJobNotifications(savedJob._id, universityId, universityName, jobDetails);
//     } catch (notificationError) {
//       console.error("Error creating notifications:", notificationError);
//       return res.status(500).json({ message: "Job created, but error creating notifications", error: notificationError.message });
//     }
//     //  --- END: Notification Logic ---

//     res
//       .status(201)
//       .json({ message: "Job created successfully", job: savedJob });
//   } catch (err) {
//     console.error(err);
//     res.status(400).json({ message: "Error creating job", error: err.message });
//   }
// });

// GET Notifications for a user (Protected Route)
// app.get("/notifications", verifyToken, async (req, res) => {
//   console.log("GET /notifications route hit!");
//   try {
//     const userId = req.user.id;
//     const page = parseInt(req.query.page) || 1;
//     const limit = parseInt(req.query.limit) || 10;

//     const notificationData = await getNotificationsForUser(userId, page, limit);

//     res.json(notificationData);
//   } catch (err) {
//     console.error("Error fetching notifications:", err);
//     res.status(500).json({ message: "Failed to fetch notifications", error: err.message });
//   }
// });

// // PUT Mark a notification as read (Protected Route)
// app.put("/notifications/:id/read", verifyToken, async (req, res) => {
//   try {
//     const notificationId = req.params.id;
//     const userId = req.user.id;

//     const result = await markNotificationAsRead(notificationId, userId);

//     if (!result) {
//       return res.status(404).json({ message: "Notification not found" });
//     }

//     res.json({ message: "Notification marked as read" });
//   } catch (err) {
//     console.error("Error marking notification as read:", err);
//     res.status(500).json({ message: "Failed to mark notification as read", error: err.message });
//   }
// });

// // PUT (Update) a job (Protected Route)
// app.put("/jobs/:id", verifyToken, async (req, res) => {
//   try {
//     const updatedJob = await JobModel.findByIdAndUpdate(
//       req.params.id,
//       req.body,
//       { new: true }
//     );
//     if (!updatedJob) {
//       return res.status(404).json({ message: "Job not found" });
//     }
//     res.json({ message: "Job updated successfully", job: updatedJob });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Error updating job", error: err.message });
//   }
// });

// // DELETE a job (Protected Route)
// app.delete("/jobs/:id", verifyToken, async (req, res) => {
//   try {
//     const deletedJob = await JobModel.findByIdAndDelete(req.params.id);
//     if (!deletedJob) {
//       return res.status(404).json({ message: "Job not found" });
//     }
//     res.json({ message: "Job deleted successfully" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Error deleting job", error: err.message });
//   }
// });

// Get jobs from the students university
// app.get("/student/jobs", verifyToken, async (req, res) => {
//   try {
//     const studentId = req.user.id; // Assuming your auth middleware puts the student ID in req.user
//     res.setHeader('Content-Type', 'application/json');
//     console.log(studentId)
//     const student = await StudentModel.findById(studentId).populate(
//       "university"
//     ); // Find the student and populate the university

//     console.log(student)

//     if (!student) {
//       return res.status(404).json({ message: "Student not found" });
//     }

//     if (!student.university) {
//       return res
//         .status(400)
//         .json({ message: "Student is not associated with any university" });
//     }

//     const universityId = student.university._id; // Get the university ID from the student
//     console.log(universityId)

//     const jobs = await JobModel.find({ university: universityId }); // Find jobs for that university

//     console.log("Jobs found:", jobs);

//     res.json(jobs);
//   } catch (error) {
//     console.error(error);
//     res
//       .status(500)
//       .json({ message: "Error fetching jobs", error: error.message });
//   }
// });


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

// Upload and parse resume
const natural = require('natural');
const tokenizer = new natural.WordTokenizer();

// Education-related keywords for better matching
const educationKeywords = {
  degrees: ['bachelor', 'master', 'phd', 'bs', 'ba', 'mba', 'ms', 'btech', 'mtech', 'associate'],
  institutions: ['university', 'college', 'institute', 'school'],
  graduationIndicators: ['graduated', 'graduation', 'class of', 'expected']
};

// Common section headers in resumes
const sectionHeaders = {
  experience: ['experience', 'work experience', 'employment history', 'work history'],
  education: ['education', 'academic background', 'academic history', 'qualifications'],
  skills: ['skills', 'technical skills', 'core competencies', 'expertise']
};

const extractPersonalInfo = (content) => {
  const personalInfo = {
    fullName: '',
    email: '',
    phone: '',
    location: '',
    linkedin: ''
  };

  // Enhanced email extraction
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const emails = content.match(emailRegex);
  if (emails) {
    personalInfo.email = emails[0];
  }

  // Enhanced phone extraction
  const phoneRegex = /(?:(?:\+?\d{1,3}[-. ]?)?\(?\d{3}\)?[-. ]?\d{3}[-. ]?\d{4})|(?:\+?\d{1,3}[-. ]?\d{9,10})/g;
  const phones = content.match(phoneRegex);
  if (phones) {
    personalInfo.phone = phones[0].replace(/[^\d+]/g, '');
  }

  // LinkedIn URL extraction
  const linkedinRegex = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9-]+/i;
  const linkedin = content.match(linkedinRegex);
  if (linkedin) {
    personalInfo.linkedin = linkedin[0];
  }

  // Location extraction (city, state format)
  const locationRegex = /([A-Z][a-zA-Z\s]+,\s*[A-Z]{2})/g;
  const locations = content.match(locationRegex);
  if (locations) {
    personalInfo.location = locations[0].trim();
  }

  // Name extraction (usually at the top of resume)
  const lines = content.split('\n');
  const firstNonEmptyLine = lines.find(line => line.trim().length > 0);
  if (firstNonEmptyLine) {
    // Exclude lines that look like emails or contain common headers
    if (!firstNonEmptyLine.includes('@') && 
        !Object.values(sectionHeaders).flat().some(header => 
          firstNonEmptyLine.toLowerCase().includes(header)
        )) {
      personalInfo.fullName = firstNonEmptyLine.trim();
    }
  }

  return personalInfo;
};

const extractEducation = (content) => {
  const education = [];
  const lines = content.split('\n');
  let isEducationSection = false;
  let currentEducation = {};

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim().toLowerCase();
    
    // Check if we're entering education section
    if (sectionHeaders.education.some(header => line.includes(header))) {
      isEducationSection = true;
      continue;
    }

    // Check if we're entering a different section
    if (isEducationSection && 
        Object.values(sectionHeaders)
          .flat()
          .filter(header => !sectionHeaders.education.includes(header))
          .some(header => line.includes(header))) {
      isEducationSection = false;
      if (Object.keys(currentEducation).length > 0) {
        education.push(currentEducation);
        currentEducation = {};
      }
      continue;
    }

    if (isEducationSection && line.length > 0) {
      // Look for degree information
      if (educationKeywords.degrees.some(degree => line.includes(degree))) {
        if (Object.keys(currentEducation).length > 0) {
          education.push(currentEducation);
          currentEducation = {};
        }
        currentEducation.degree = line;
      }
      // Look for institution
      else if (educationKeywords.institutions.some(inst => line.includes(inst))) {
        currentEducation.institution = line;
      }
      // Look for graduation year
      const yearRegex = /20\d{2}/;
      const year = line.match(yearRegex);
      if (year && educationKeywords.graduationIndicators.some(indicator => 
        line.includes(indicator)
      )) {
        currentEducation.graduationYear = year[0];
      }
      // Look for GPA
      const gpaRegex = /gpa:?\s*([0-4]\.\d{1,2})/i;
      const gpa = line.match(gpaRegex);
      if (gpa) {
        currentEducation.gpa = parseFloat(gpa[1]);
      }
    }
  }

  if (Object.keys(currentEducation).length > 0) {
    education.push(currentEducation);
  }

  return education;
};

const extractSkills = (content) => {
  const skills = new Set();
  const commonSkills = [
    // Technical Skills
    'javascript', 'python', 'java', 'c++', 'c#', 'ruby', 'php', 'swift',
    'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask',
    'mongodb', 'mysql', 'postgresql', 'oracle', 'sql server',
    'aws', 'azure', 'gcp', 'docker', 'kubernetes',
    'html', 'css', 'sass', 'less', 'bootstrap',
    'git', 'jenkins', 'jira', 'agile', 'scrum',
    
    // Common frameworks and tools
    'spring boot', 'laravel', 'tensorflow', 'pytorch', 'scikit-learn',
    'webpack', 'babel', 'redux', 'graphql', 'rest api',
    
    // Soft Skills
    'leadership', 'communication', 'problem solving', 'team management',
    'project management', 'critical thinking', 'time management','Customer Service',
    'Interpersonal Skills','Problem Solving','Teamwork','Adaptability','Conflict Resolution',
    'Creativity','Work Ethic','Leadership','Positivity','Time Management','Critical Thinking',
    'Communication','Flexibility','Attention to Detail','Organization','Emotional Intelligence',
    'Persuasion','Resilience','Stress Management','Decision Making','Empathy','Patience',
  ];

  const words = content.toLowerCase().split(/[\s,]+/);
  
  // Check for single-word skills
  words.forEach(word => {
    if (commonSkills.includes(word)) {
      skills.add(word);
    }
  });

  // Check for multi-word skills
  commonSkills.forEach(skill => {
    if (skill.includes(' ') && content.toLowerCase().includes(skill)) {
      skills.add(skill);
    }
  });

  return Array.from(skills);
};

const extractExperience = (content) => {
  const experience = [];
  const lines = content.split('\n');
  let isExperienceSection = false;
  let currentExperience = {};
  
  const dateRegex = /((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{4})\s*(?:-|to)\s*((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{4}|present)/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    if (sectionHeaders.experience.some(header => 
      line.toLowerCase().includes(header)
    )) {
      isExperienceSection = true;
      continue;
    }

    if (isExperienceSection && 
        Object.values(sectionHeaders)
          .flat()
          .filter(header => !sectionHeaders.experience.includes(header))
          .some(header => line.toLowerCase().includes(header))) {
      isExperienceSection = false;
      if (Object.keys(currentExperience).length > 0) {
        experience.push(currentExperience);
        currentExperience = {};
      }
      continue;
    }

    if (isExperienceSection && line.length > 0) {
      // Look for date ranges
      const dates = line.match(dateRegex);
      if (dates) {
        if (Object.keys(currentExperience).length > 0) {
          experience.push(currentExperience);
          currentExperience = {};
        }
        currentExperience.startDate = dates[1];
        currentExperience.endDate = dates[2];
        continue;
      }

      // If line contains no dates and we don't have a company name yet, it might be the company
      if (!currentExperience.company && line.length < 100) {
        currentExperience.company = line;
      }
      // If we have a company but no position, this might be the position
      else if (currentExperience.company && !currentExperience.position && line.length < 100) {
        currentExperience.position = line;
      }
      // Otherwise, add to description
      else if (currentExperience.company) {
        if (!currentExperience.description) {
          currentExperience.description = [];
        }
        if (line.length > 0) {
          currentExperience.description.push(line);
        }
      }
    }
  }

  if (Object.keys(currentExperience).length > 0) {
    experience.push(currentExperience);
  }

  return experience;
};

// Main parser function
const parseResume = async (buffer) => {
  try {
    const pdfData = await pdfParse(buffer);
    const content = pdfData.text;

    return {
      personalInfo: extractPersonalInfo(content),
      education: extractEducation(content),
      experience: extractExperience(content),
      skills: extractSkills(content)
    };
  } catch (error) {
    throw new Error(`Error parsing resume: ${error.message}`);
  }
};

// Update your route to use the new parser
app.post('/resume/upload', verifyToken, diskupload.single('resume'), async (req, res) => {
  try {
      if (!req.file) {
          return res.status(400).json({ message: 'No file uploaded' });
      }

      // Process the file (add your resume parsing logic here)
      const resumePath = req.file.path;
      const fileUrl = `${req.protocol}://${req.get('host')}/resumes/${path.basename(resumePath)}`;

      // Save to database (example using Mongoose)
      const resume = new ResumeModel({
          studentId: req.user.id,
          originalName: req.file.originalname,
          storagePath: resumePath,
          fileUrl: fileUrl,
          uploadDate: new Date()
      });

      await resume.save();

      res.status(200).json({
          message: 'Resume uploaded successfully',
          resumePath: fileUrl,
          resumeId: resume._id
      });
  } catch (error) {
      console.error('Upload error:', error);
      
      // Clean up the uploaded file if error occurred
      if (req.file && fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
      }

      res.status(500).json({ 
          message: 'Error uploading resume',
          error: error.message 
      });
  }
});
  
  // Create resume from provided information
  app.post('/resume/create', verifyToken, async (req, res) => {
    try {
      const { personalInfo, education, experience, skills } = req.body;
  
      // Validate required fields
      if (!personalInfo || !personalInfo.fullName || !personalInfo.email) {
        return res.status(400).json({ message: 'Personal information is required' });
      }
  
      const resume = new ResumeModel({
        studentId: req.user.id,
        personalInfo,
        education,
        experience,
        skills,
        isUploaded: false
      });
  
      await resume.save();
  
      res.json({
        message: 'Resume created successfully',
        resumeId: resume._id
      });
    } catch (error) {
      console.error('Error creating resume:', error);
      res.status(500).json({ message: 'Error creating resume', error: error.message });
    }
  });
  
  // Get resume by ID
  app.get('/resume/:id', verifyToken, async (req, res) => {
    try {
      const resume = await ResumeModel.findOne({
        _id: req.params.id,
        studentId: req.user.id
      });
  
      if (!resume) {
        return res.status(404).json({ message: 'Resume not found' });
      }
  
      res.json(resume);
    } catch (error) {
      console.error('Error fetching resume:', error);
      res.status(500).json({ message: 'Error fetching resume', error: error.message });
    }
  });
  
  // Update resume
  app.put('/resume/:id', verifyToken, async (req, res) => {
    try {
      const { personalInfo, education, experience, skills } = req.body;
      
      const resume = await ResumeModel.findOneAndUpdate(
        { _id: req.params.id, studentId: req.user.id },
        {
          personalInfo,
          education,
          experience,
          skills,
          updatedAt: new Date()
        },
        { new: true }
      );
  
      if (!resume) {
        return res.status(404).json({ message: 'Resume not found' });
      }
  
      res.json({
        message: 'Resume updated successfully',
        resume
      });
    } catch (error) {
      console.error('Error updating resume:', error);
      res.status(500).json({ message: 'Error updating resume', error: error.message });
    }
})

// Add this endpoint in your index.js
// Add this near your other student-related routes
app.get("/api/student/profile", verifyToken, async (req, res) => {
    try {
      const studentId = req.user.id;
      console.log("Fetching profile for student:", studentId);
  
      const student = await StudentModel.findById(studentId)
        .select('-password')
        .populate({
          path: 'university',
          select: 'name'  // Explicitly select the name field
        });
  
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }
  
      // Transform the response to ensure university is properly formatted
      const formattedStudent = {
        ...student.toObject(),
        university: student.university ? student.university.name : null
      };
  
      console.log("Found student:", formattedStudent);
      res.json(formattedStudent);
    } catch (error) {
      console.error("Error fetching student profile:", error);
      res.status(500).json({ message: "Error fetching profile", error: error.message });
    }
  });

  app.put("/api/student/profile", verifyToken, async (req, res) => {
    try {
      const studentId = req.user.id;
      const updates = { ...req.body };
  
      // If university name is provided, look up the university ID
      if (updates.university) {
        // First, try to find the university by name
        const university = await UniversityModel.findOne({ name: updates.university });
        
        if (!university) {
          return res.status(400).json({ 
            message: "University not found. Please provide a valid university name." 
          });
        }
        
        // Replace the university name with the university ObjectId
        updates.university = university._id;
      }
  
      // Handle password update if needed
      if (updates.password) {
        const salt = await bcrypt.genSalt(10);
        updates.password = await bcrypt.hash(updates.password, salt);
      }
  
      const student = await StudentModel.findByIdAndUpdate(
        studentId,
        { $set: updates },
        { new: true }
      )
        .select('-password')
        .populate({
          path: 'university',
          select: 'name'
        });
  
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }
  
      // Format the response
      const formattedStudent = {
        ...student.toObject(),
        university: student.university ? student.university.name : null
      };
  
      res.json({
        message: "Profile updated successfully",
        student: formattedStudent
      });
    } catch (error) {
      console.error("Error updating student profile:", error);
      res.status(500).json({ message: "Error updating profile", error: error.message });
    }
  });

// Apply to Job API Endpoint
// app.post("/student/jobs/:jobId/apply", verifyToken, async (req, res) => {
//   const { jobId } = req.params;
//   const studentId = req.user.id;

//   try {
//     const job = await JobModel.findById(jobId);
//     const student = await StudentModel.findById(studentId);

//     if (!job) {
//       return res.status(404).json({ message: "Job not found" });
//     }

//     if (!student) {
//       return res.status(404).json({ message: "Student not found" });
//     }

//     if (job.applicants.includes(studentId)) {
//       return res
//         .status(400)
//         .json({ message: "You have already applied for this job" });
//     }

//     // Add student ID only if it's valid
//     if (studentId) {
//       job.applicants.push(studentId);
//     }

//     await job.save();

//     // Convert to plain JS object and add applied: true
//     const jobWithStatus = job.toObject();
//     jobWithStatus.applied = true;

//     res.status(200).json({
//       message: "Application submitted successfully",
//       job: jobWithStatus
//     });
//   } catch (error) {
//     console.error("Error applying to job:", error);
//     res.status(500).json({
//       message: "Failed to apply for the job",
//       error: error.message
//     });
//   }
// });


// // Get Applied Jobs API Endpoint
// app.get("/student/jobs/applied", verifyToken, async (req, res) => {
//   const studentId = req.user.id; // Student ID from token

//   try {
//       // Find jobs where the current student's ID is in the applicants array
//       const appliedJobs = await JobModel.find({ applicants: studentId });

//       res.status(200).json(appliedJobs);
//   } catch (error) {
//       console.error("Error fetching applied jobs:", error);
//       res
//           .status(500)
//           .json({
//               message: "Failed to fetch applied jobs",
//               error: error.message,
//           });
//   }
// });
app.use(cors());

app.use('/student/jobs', verifyToken, JobRoutes); // Add verifyToken if you want JWT protected route

app.use('/notifications', verifyToken, NotificationRoutes);

app.listen(PORT, () => {
console.log(`Server is running on ${PORT}.`);
});

export default app;