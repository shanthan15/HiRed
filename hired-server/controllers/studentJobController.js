// controllers/studentJobController.js
import RecruiterJobService from "../services/recruiterJobService.js";
import UniversityService from "../services/universityService.js";

class StudentJobController {
  constructor() {
    this.jobService = new RecruiterJobService();
    this.universityService = new UniversityService();
  }

  getAllUniversities = async (req, res) => {
    try {
      const universities = await this.universityService.getAllUniversitiesForDropdown();
      res.json(universities);
    } catch (error) {
      console.error("Error fetching universities:", error);
      res.status(500).json({ message: 'Failed to fetch universities' });
    }
  };

  getAllJobs = async (req, res) => {
    try {
      // Get all active jobs
      const jobs = await this.jobService.getAllActiveJobs();
      res.json(jobs);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error fetching jobs", error: err.message });
    }
  };

  getJobById = async (req, res) => {
    try {
      const job = await this.jobService.getJobById(req.params.id);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      // Only return active jobs
      if (job.status !== "Active") {
        return res.status(403).json({ message: "This job is no longer active" });
      }
      
      res.json(job);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error fetching job", error: err.message });
    }
  };
  
  applyForJob = async (req, res) => {
    try {
      const jobId = req.params.id;
      const studentId = req.user.id;
      
      // Check if job exists and is active
      const job = await this.jobService.getJobById(jobId);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      if (job.status !== "Active") {
        return res.status(400).json({ message: "This job is no longer accepting applications" });
      }
      
      // Check if student has already applied
      if (job.applicants.includes(studentId)) {
        return res.status(400).json({ message: "You have already applied for this job" });
      }
      
      // Add student to applicants and increment count
      await this.jobService.addApplicant(jobId, studentId);
      
      res.json({ message: "Application submitted successfully" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error applying for job", error: err.message });
    }
  };
}

export default StudentJobController;