import RecruiterJobModel from "../models/RecruiterJob.js";
import mongoose from "mongoose";
const ObjectId = mongoose.Types.ObjectId;

/**
 * @function applyToRecruiterJob
 * @description Allows a student to apply to a specific recruiter job posting.
 *
 * Validates the job ID, checks for existing application, and adds a new application entry to the job.
 *
 * @param {Object} req - Express request object
 * @param {string} req.params.jobId - ID of the recruiter job to apply to
 * @param {Object} req.user - Authenticated user object
 * @param {string} req.user.id - ID of the student applying
 * @param {Object} req.body - Request body containing resumePath
 * @param {string} req.body.resumePath - Path to the uploaded resume
 * @param {Object} res - Express response object
 *
 * @returns {Object} JSON response indicating success or failure of the application process
 */
export const applyToRecruiterJob = async (req, res) => {
    const { jobId } = req.params;
    const studentId = req.user.id;
    const { resumePath } = req.body;

    // Validate ID format
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
        return res.status(400).json({ message: "Invalid Job ID format" });
    }

    try {
        // Validate required fields
        if (!resumePath) {
            return res.status(400).json({ message: "Resume path is required" });
        }

        // Find job with validation
        const job = await RecruiterJobModel.findById(jobId);
        if (!job) {
            console.log(`Job not found: ${jobId}`);
            return res.status(404).json({ message: "Job not found" });
        }

        // Check existing application
        const existingApplication = job.applicants.find(applicant => 
            applicant.studentId.toString() === studentId
        );
        
        if (existingApplication) {
            return res.status(400).json({ 
                message: "You have already applied to this position",
                existingStatus: existingApplication.status
            });
        }

        // Add new application
        job.applicants.push({
            studentId: new ObjectId(studentId),
            appliedAt: new Date(),
            resumePath,
            status: 0
        });

        job.applicantCount = job.applicants.length; // More reliable count
        
        await job.save();
        return res.status(200).json({ 
            message: "Application submitted successfully",
            applicationStatus: 0
        });

    } catch (error) {
        console.error("Application error details:", error);
        return res.status(500).json({ 
            message: "Application processing failed",
            error: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

/**
 * @function getAppliedRecruiterJobs
 * @description Retrieves all recruiter job postings that the logged-in student has applied to.
 *
 * @param {Object} req - Express request object
 * @param {Object} req.user - Authenticated user object
 * @param {string} req.user.id - ID of the student
 * @param {Object} res - Express response object
 *
 * @returns {Object} JSON array of recruiter jobs the student has applied to, or error message
 */
export const getAppliedRecruiterJobs = async (req, res) => {
  const studentId = req.user.id; // Student ID from token
  
  try {
    // Find recruiter jobs where the current student's ID is in the applicants array
    const appliedRecruiterJobs = await RecruiterJobModel.find({ 
        "applicants.studentId": new ObjectId(req.user.id) // Use ObjectId here
    });
    
    res.status(200).json(appliedRecruiterJobs);
  } catch (error) {
    console.error("Error fetching applied recruiter jobs:", error);
    res.status(500).json({
      message: "Failed to fetch applied recruiter jobs",
      error: error.message
    });
  }
};