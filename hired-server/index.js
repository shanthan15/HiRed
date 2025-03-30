import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import UniversityModel from "./models/University.js";
import bcrypt from "bcrypt";
import session from "express-session";

import StudentModel from "./models/Students.js";
import path from "path";
import { fileURLToPath } from "url";

import JobModel from "./models/Job.js";
import { resumeRoutes } from "./routes/resumeRoutes.js";
import AdminModel from './models/Admin.js';
import RecruiterModel from './models/Recruiter.js';
import {AdminRoute} from "./routes/AdminRoutes.js";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { getNotificationsForUser, createJobNotifications, markNotificationAsRead } from './service/notificationservice.js';

import { getNotificationsForUser, createJobNotifications, markNotificationAsRead } from './controllers/notifications.js';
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
import { resumeRoutes } from "./routes/resumeRoutes.js";
import {AdminRoute} from "./routes/AdminRoutes.js";

import multer from 'multer';
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');
import ResumeModel from './models/Resume.js';
import JobRoutes from './routes/JobRoutes.js'

import passport from "./config/passport.js";
import connectDB from "./config/database.js";
import authRoutes from "./routes/authRoutes.js";

import studentPasswordRoutes from "./routes/studentPasswordRoutes.js";
import universityPasswordRoutes from "./routes/universityPasswordRoutes.js";
import studentRoutes from "./routes/StudentRoutes.js";
import universityRoutes from "./routes/universityRoutes.js";




import { verifyToken } from "./middleware/authMiddleware.js";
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


// Connect to Database
connectDB();

// Routes
app.use(authRoutes);

app.use("/student-pwd-reset", studentPasswordRoutes);
app.use("/university-pwd-reset", universityPasswordRoutes);
app.use("/student", studentRoutes);
app.use("/university", universityRoutes);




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

app.use('/universities', UniversityRoutes);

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

app.use(cors());

app.use('/student/jobs', verifyToken, JobRoutes); // Add verifyToken if you want JWT protected route

app.use('/notifications', verifyToken, NotificationRoutes);

app.listen(PORT, () => {
console.log(`Server is running on ${PORT}.`);
});

export default app;