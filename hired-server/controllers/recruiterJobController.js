// controllers/recruiterJobController.js
import RecruiterJobService from "../services/recruiterJobService.js";
import UniversityService from "../services/universityService.js";

class RecruiterJobController {
  constructor(
    jobService = new RecruiterJobService(),
    universityService = new UniversityService()
  ) {
    this.jobService = jobService;
    this.universityService = universityService;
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
      const jobs = await this.jobService.getJobsByRecruiterId(req.user.id);
      res.json(jobs);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error fetching jobs", error: err.message });
    }
  };

  getJobById = async (req, res) => {
    try {
      const job = await this.jobService.getJobByIdAndRecruiterId(req.params.id, req.user.id);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      res.json(job);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error fetching job", error: err.message });
    }
  };

  createJob = async (req, res) => {
    try {
      const { isUniversitySpecific, selectedUniversities, _id, ...jobDetails } = req.body;
      
      const savedJob = await this.jobService.createJob({
        ...jobDetails,
        recruiterId: req.user.id,
        isUniversitySpecific,
        selectedUniversities: isUniversitySpecific ? selectedUniversities : []
      });
      
      res.status(201).json({ 
        message: "Job created successfully", 
        job: savedJob 
      });
    } catch (err) {
      console.error(err);
      res.status(400).json({ message: "Error creating job", error: err.message });
    }
  };

  updateJob = async (req, res) => {
    try {
      const jobExists = await this.jobService.jobExistsForRecruiter(req.params.id, req.user.id);
      
      if (!jobExists) {
        return res.status(404).json({ message: "Job not found or unauthorized" });
      }
      
      const updatedJob = await this.jobService.updateJob(req.params.id, req.body);
      
      res.json({ message: "Job updated successfully", job: updatedJob });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error updating job", error: err.message });
    }
  };

  deleteJob = async (req, res) => {
    try {
      const jobExists = await this.jobService.jobExistsForRecruiter(req.params.id, req.user.id);
      
      if (!jobExists) {
        return res.status(404).json({ message: "Job not found or unauthorized" });
      }
      
      await this.jobService.deleteJob(req.params.id);
      res.json({ message: "Job deleted successfully" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error deleting job", error: err.message });
    }
  };

  // New controller method for updating an applicant's status
  updateApplicantStatus = async (req, res) => {
    const { id, applicantId } = req.params;
    const { status } = req.body; // Expected values: 0 = Pending, 1 = Accepted, 2 = Rejected
    try {
      const updatedApplicant = await this.jobService.updateApplicantStatus(
        id,
        req.user.id,
        applicantId,
        status
      );
      res.json({ message: "Applicant status updated", applicant: updatedApplicant });
    } catch (error) {
      console.error("Error updating applicant status:", error);
      res.status(500).json({ message: error.message });
    }
  };
}

export default RecruiterJobController;
