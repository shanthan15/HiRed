// controllers/recruiterApplyJobController.js
import RecruiterJobModel from "../models/RecruiterJob.js";
import StudentModel from "../models/Students.js";

export const applyToRecruiterJob = async (req, res) => {
  const { jobId } = req.params;
  const studentId = req.user.id; // Student ID from token
  const { resumePath } = req.body; // Get the resume path from request body
  
  try {
    const job = await RecruiterJobModel.findById(jobId);
    const student = await StudentModel.findById(studentId);
    
    if (!job) {
      return res.status(404).json({ message: "Recruiter job not found" });
    }
    
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    
    // Check if student has already applied
    const alreadyApplied = job.applicants.some(applicant => 
      applicant.studentId.toString() === studentId
    );
    
    if (alreadyApplied) {
      return res.status(400).json({ message: "You have already applied for this job" });
    }
    
    // Verify we have a resume path
    if (!resumePath) {
      return res.status(400).json({ 
        message: "No resume provided. Please upload a resume before applying." 
      });
    }
    
    // Add the applicant with additional information
    job.applicants.push({
      studentId: studentId,
      appliedAt: new Date(),
      resumePath: resumePath
    });
    
    job.applicantCount += 1;
    await job.save();
    
    res.status(200).json({ message: "Application submitted successfully" });
  } catch (error) {
    console.error("Error applying to recruiter job:", error);
    res.status(500).json({
      message: "Failed to apply for the recruiter job",
      error: error.message
    });
  }
};

export const getAppliedRecruiterJobs = async (req, res) => {
  const studentId = req.user.id; // Student ID from token
  
  try {
    // Find recruiter jobs where the current student's ID is in the applicants array
    const appliedRecruiterJobs = await RecruiterJobModel.find({ 
      "applicants.studentId": studentId 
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