import pdfParse from 'pdf-parse';
import natural from 'natural';
import path from 'path';
import fs from 'fs';
import ResumeModel from '../models/Resume.js';

class ResumeParserHelper {
  static tokenizer = new natural.WordTokenizer();

  static sectionHeaders = {
    experience: ['experience', 'work experience', 'employment history', 'work history', 'professional experience', 'career history', 'job history', 'professional background'],
    education: ['education', 'academic background', 'qualifications', 'certifications', 'courses', 'academic qualifications', 'academic history'],
    skills: ['skills', 'technical skills', 'core competencies', 'expertise', 'proficiencies', 'capabilities', 'strengths', 'competencies']
  };

  static educationKeywords = {
    degrees: ['bachelor', 'master', 'phd', 'bs', 'ba', 'mba', 'ms', 'ph.d', 'doctorate', 'diploma', 'certificate', 'associate'],
    institutions: ['university', 'college', 'institute', 'school', 'academy', 'polytechnic', 'polytechnique', 'campus', 'faculty'],
    graduationIndicators: ['graduated', 'graduation', 'class of', 'expected', 'expected graduation', 'completion', 'completed']
  };

  static commonSkills = [
    'javascript', 'python', 'java', 'react', 'node.js', 'aws',
    'leadership', 'communication', 'problem solving', 'team management',
    'project management', 'time management', 'customer service',
    'microsoft office', 'data analysis', 'research', 'public',
    'speaking', 'marketing', 'social media', 'sales', 'html',
    'css', 'sql', 'git', 'agile', 'scrum', 'kanban', 'docker',
    'kubernetes', 'jenkins', 'linux', 'windows', 'macos',
    'angular', 'vue', 'typescript', 'ruby', 'rails', 'php',
    'laravel', 'symfony', 'django', 'flask', 'express', 'mongodb',
    'mysql', 'postgresql', 'oracle', 'sql server', 'firebase',
    'rest', 'graphql', 'apis', 'oauth', 'jwt', 'websockets',
    'redux', 'flux', 'design patterns', 'algorithms', 'data structures',
    'machine learning', 'deep learning', 'neural networks',
    'computer vision', 'natural language processing', 'nlp',
    'big data', 'hadoop', 'spark', 'kafka', 'flume', 'sqoop',
    'hive', 'hbase', 'zookeeper', 'mapreduce', 'oop', 'functional',
    'programming', 'design', 'architecture', 'microservices',
    'serverless', 'cloud', 'devops', 'sre', 'site reliability',
  ];

  static extractPersonalInfo(content) {
    const personalInfo = { /* ... existing implementation ... */ };
    return personalInfo;
  }

  static extractEducation(content) {
    const education = [];
    // Update references to use class properties
    const educationSectionHeaders = ResumeParserHelper.sectionHeaders.education;
    const degrees = ResumeParserHelper.educationKeywords.degrees;
    // ... rest of existing implementation ...
    return education;
  }

  static extractSkills(content) {
    const skills = new Set();
    const skillList = ResumeParserHelper.commonSkills;
    // ... rest of existing implementation ...
    return Array.from(skills);
  }

  static extractExperience(content) {
    const experience = [];
    // ... existing implementation ...
    return experience;
  }

  static async parseResume(buffer) {
    try {
      const pdfData = await pdfParse(buffer);
      const content = pdfData.text;

      return {
        personalInfo: this.extractPersonalInfo(content),
        education: this.extractEducation(content),
        experience: this.extractExperience(content),
        skills: this.extractSkills(content)
      };
    } catch (error) {
      throw new Error(`Error parsing resume: ${error.message}`);
    }
  }
}

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const resumePath = req.file.path;
    const fileUrl = `${req.protocol}://${req.get('host')}/resumes/${path.basename(resumePath)}`;
    const fileBuffer = fs.readFileSync(resumePath);
    
    // Use helper class
    const extractedInfo = await ResumeParserHelper.parseResume(fileBuffer);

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
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({
      message: 'Error uploading resume',
      error: error.message
    });
  }
};

export const createResume = async (req, res) => {
  try {
    const { personalInfo, education, experience, skills } = req.body;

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