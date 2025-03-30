// controllers/recruiterApplyJobController.js
import RecruiterJobModel from "../models/RecruiterJob.js";
import mongoose from "mongoose";
const ObjectId = mongoose.Types.ObjectId;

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

        console.log(`Application successful for job ${jobId}`);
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