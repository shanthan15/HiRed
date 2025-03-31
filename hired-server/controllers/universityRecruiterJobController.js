// controllers/universityRecruiterJobController.js
import RecruiterJobService from "../services/recruiterJobService.js";

class UniversityRecruiterJobController {
  constructor(jobService = new RecruiterJobService()) {
    this.jobService = jobService;
  }

  getRecruiterJobsForUniversity = async (req, res) => {
    try {
      const universityId = req.params.universityId;
      if (!universityId) {
        return res.status(400).json({ message: "University ID is required" });
      }
      
      const jobs = await this.jobService.getJobsForUniversity(universityId);
      res.json(jobs);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error fetching recruiter jobs", error: err.message });
    }
  };

  getRecruiterJobById = async (req, res) => {
    try {
      const jobId = req.params.id;
      if (!jobId) {
        return res.status(400).json({ message: "Job ID is required" });
      }
      
      const job = await this.jobService.getJobById(jobId);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      res.json(job);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error fetching job details", error: err.message });
    }
  };

  // New method to update a recruiter job
  updateRecruiterJob = async (req, res) => {
    try {
      const jobId = req.params.id;
      const jobData = req.body;
      const updatedJob = await this.jobService.updateJob(jobId, jobData);
      if (!updatedJob) {
        return res.status(404).json({ message: "Job not found" });
      }
      res.json(updatedJob);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error updating job", error: err.message });
    }
  };

  // New method to delete a recruiter job
  deleteRecruiterJob = async (req, res) => {
    try {
      const jobId = req.params.id;
      const deletedJob = await this.jobService.deleteJob(jobId);
      if (!deletedJob) {
        return res.status(404).json({ message: "Job not found" });
      }
      res.json({ message: "Job deleted successfully" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error deleting job", error: err.message });
    }
  };
}

export default UniversityRecruiterJobController;
