import pdfParse from 'pdf-parse';
import natural from 'natural';
import path from 'path';
import fs from 'fs';
import ResumeModel from '../models/Resume.js';

const tokenizer = new natural.WordTokenizer();

// Education-related keywords for better matching
const educationKeywords = {
  degrees: ['bachelor', 'master', 'phd', 'bs', 'ba', 'mba', 'ms', 'btech', 'mtech', 'associate', 'diploma', 'certification'],
  institutions: ['university', 'college', 'institute', 'school', 'academy',  'polytechnic', 'polytechnique'],
  graduationIndicators: ['graduated', 'graduation', 'class of', 'expected']
};

// Common section headers in resumes
const sectionHeaders = {
  experience: ['experience', 'work experience', 'employment history', 'work history',   'professional experience', 'professional background', 'professional history', 'professional projects', 'professional achievements', 'professional qualifications'],
  education: ['education', 'academic background', 'academic history', 'qualifications', 'certifications', 'courses', 'training', 'academic qualifications', 'academic training', 'academic achievements', 'academic experience', 'academic projects'],
  skills: ['skills', 'technical skills', 'core competencies', 'expertise', 'proficiencies', 'languages', 'tools', 'technologies', 'frameworks', 'databases', 'software', 'certifications', 'awards', 'honors', 'publications', 'patents', 'projects']
};

/**
 * @function extractPersonalInfo
 * @description Extracts personal details like name, email, phone, location, and LinkedIn from resume text.
 * @param {string} content - Full text content of the resume
 * @returns {Object} Extracted personal information
 */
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
  const phoneRegex = /\+?\d{1,3}[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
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
    if (
      !firstNonEmptyLine.includes('@') &&
      !Object.values(sectionHeaders).flat().some(header => firstNonEmptyLine.toLowerCase().includes(header))
    ) {
      personalInfo.fullName = firstNonEmptyLine.trim();
    }
  }

  return personalInfo;
};


/**
 * @function extractEducation
 * @description Extracts education history from the resume text.
 * @param {string} content - Full text content of the resume
 * @returns {Array} Array of education entries
 */
const extractEducation = (content) => {
  const education = [];
  const lines = content.split('\n');
  let isEducationSection = false;
  let currentEducation = {};

  for (const line of lines) {
    const trimmedLine = line.trim().toLowerCase();
    
    // Check if we're entering education section
    if (sectionHeaders.education.some(header => trimmedLine.includes(header))) {
      isEducationSection = true;
      continue;
    }
  
    // Check if we're entering a different section
    if (isEducationSection &&
        Object.values(sectionHeaders)
          .flat()
          .filter(header => !sectionHeaders.education.includes(header))
          .some(header => trimmedLine.includes(header))) {
      isEducationSection = false;
      if (Object.keys(currentEducation).length > 0) {
        education.push(currentEducation);
        currentEducation = {};
      }
      continue;
    }
  
    if (isEducationSection && trimmedLine.length > 0) {
      // Look for degree information
      if (educationKeywords.degrees.some(degree => trimmedLine.includes(degree))) {
        if (Object.keys(currentEducation).length > 0) {
          education.push(currentEducation);
          currentEducation = {};
        }
        currentEducation.degree = trimmedLine;
      }
      // Look for institution
      else if (educationKeywords.institutions.some(inst => trimmedLine.includes(inst))) {
        currentEducation.institution = trimmedLine;
      }
      // Look for graduation year
      const yearRegex = /20\d{2}/;
      const year = trimmedLine.match(yearRegex);
      if (year && educationKeywords.graduationIndicators.some(indicator => trimmedLine.includes(indicator))) {
        currentEducation.graduationYear = year[0];
      }
      // Look for GPA
      const gpaRegex = /gpa:?\s*([0-4]\.\d{1,2})/i;
      const gpa = trimmedLine.match(gpaRegex);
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

/**
 * @function extractSkills
 * @description Extracts common technical and soft skills from resume text.
 * @param {string} content - Full text content of the resume
 * @returns {Array<string>} List of skills found
 */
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
    'android', 'ios', 'react native', 'flutter',
    'tensorflow', 'pytorch', 'scikit-learn',
    'webpack', 'babel', 'redux', 'graphql', 'rest api',
    
    
    // Common frameworks and tools
    'spring boot', 'laravel', 'tensorflow', 'pytorch', 'scikit-learn',
    'webpack', 'babel', 'redux', 'graphql', 'rest api',
    'maven', 'gradle', 'npm', 'yarn', 'composer', 'pip',
    'jest', 'mocha', 'chai', 'enzyme', 'cypress',
    'storybook', 'mocha', 'jasmine', 'karma',
    'eslint', 'prettier', 'stylelint', 'tslint',
    
    // Soft Skills
    'leadership', 'communication', 'problem solving', 'team management',
    'project management', 'critical thinking', 'time management', 'customer service',
    'interpersonal skills', 'teamwork', 'adaptability', 'conflict resolution',
    'creativity', 'work ethic', 'leadership', 'positivity', 'time management', 'critical thinking',
    'communication', 'flexibility', 'attention to detail', 'organization', 'emotional intelligence',
    'persuasion', 'resilience', 'stress management', 'decision making', 'empathy', 'patience',
    'negotiation', 'conflict resolution', 'active listening', 'collaboration', 'delegation',
    'motivation', 'mentoring', 'coaching', 'feedback', 'inclusivity', 'diversity', 'equity',
    'inclusion', 'cultural competence', 'cultural awareness', 'cultural sensitivity',
    'cultural intelligence', 'cultural humility', 'cultural responsiveness'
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

/**
 * @function extractExperience
 * @description Extracts work experience sections with company, role, dates, and descriptions.
 * @param {string} content - Full text content of the resume
 * @returns {Array} Array of experience entries
 */
const extractExperience = (content) => {
  const experience = [];
  const lines = content.split('\n');
  let isExperienceSection = false;
  let currentExperience = {};
  
  const dateRegex = /((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{4})\s*(?:-|to)\s*((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{4}|present)/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    if (sectionHeaders.experience.some(header => line.toLowerCase().includes(header))) {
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

/**
 * @function parseResume
 * @description Parses a PDF resume buffer and extracts structured information.
 * @param {Buffer} buffer - PDF file buffer
 * @returns {Object} Parsed resume information
 */
export const parseResume = async (buffer) => {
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

/**
 * @function uploadResume
 * @description Handles file upload, parses resume, saves extracted data to MongoDB.
 *
 * @param {Object} req - Express request object (must include file and user)
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with resume metadata and extracted info
 */
export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Process the file (resume parsing logic can be used here if needed)
    const resumePath = req.file.path;
    const fileUrl = `${req.protocol}://${req.get('host')}/resumes/${path.basename(resumePath)}`;

    // Parse the resume to extract information
    const fileBuffer = fs.readFileSync(resumePath);
    const extractedInfo = await parseResume(fileBuffer);

    // Save to database (example using Mongoose)
    const resume = new ResumeModel({
      studentId: req.user.id,
      originalName: req.file.originalname,
      storagePath: resumePath,
      fileUrl: fileUrl,
      uploadDate: new Date(),
      extractedInfo: extractedInfo
    });

    await resume.save();

    res.status(200).json({
      message: 'Resume uploaded successfully',
      resumePath: fileUrl,
      resumeId: resume._id,
      extractedInfo: extractedInfo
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
};

/**
 * @function createResume
 * @description Saves a manually entered resume to the database (non-uploaded version).
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with success message and resume ID
 */
export const createResume = async (req, res) => {
  try {
    const { personalInfo, education, experience, skills } = req.body;

    // Validate required fields
    if (!personalInfo?.fullName || !personalInfo?.email) {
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
};
