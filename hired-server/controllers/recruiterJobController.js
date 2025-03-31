import RecruiterJobService from "../services/recruiterJobService.js";
import UniversityService from "../services/universityService.js";

/**
 * @class RecruiterJobController
 * @description Controller for managing recruiter job postings and applicants.
 */
class RecruiterJobController {
  constructor() {
    /**
     * @property {RecruiterJobService} jobService - Service to handle job-related logic
     * @property {UniversityService} universityService - Service to fetch universities
     */
    this.jobService = new RecruiterJobService();
    this.universityService = new UniversityService();
  }

  /**
   * @function getAllUniversities
   * @description Retrieves all universities for dropdown selection in job creation.
   * 
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * 
   * @returns {Object} JSON list of universities or error
   */
  getAllUniversities = async (req, res) => {
    try {
      const universities = await this.universityService.getAllUniversitiesForDropdown();
      res.json(universities);
    } catch (error) {
      console.error("Error fetching universities:", error);
      res.status(500).json({ message: 'Failed to fetch universities' });
    }
  };

  /**
   * @function getAllJobs
   * @description Retrieves all jobs posted by the logged-in recruiter.
   * 
   * @param {Object} req - Express request object (contains authenticated user)
   * @param {Object} res - Express response object
   * 
   * @returns {Object} JSON list of jobs or error
   */
  getAllJobs = async (req, res) => {
    try {
      const jobs = await this.jobService.getJobsByRecruiterId(req.user.id);
      res.json(jobs);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error fetching jobs", error: err.message });
    }
  };

  /**
   * @function getJobById
   * @description Fetches a specific job posted by the logged-in recruiter using job ID.
   * 
   * @param {Object} req - Express request object
   * @param {string} req.params.id - Job ID
   * @param {Object} res - Express response object
   * 
   * @returns {Object} JSON job details or error
   */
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

  /**
   * @function createJob
   * @description Creates a new job posting by the recruiter.
   * 
   * @param {Object} req - Express request object
   * @param {Object} req.body - Job details
   * @param {Object} res - Express response object
   * 
   * @returns {Object} JSON confirmation and created job or error
   */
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

  /**
   * @function updateJob
   * @description Updates an existing job posting (only if it belongs to the recruiter).
   * 
   * @param {Object} req - Express request object
   * @param {string} req.params.id - Job ID
   * @param {Object} req.body - Updated job fields
   * @param {Object} res - Express response object
   * 
   * @returns {Object} JSON confirmation and updated job or error
   */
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

  /**
   * @function deleteJob
   * @description Deletes a job if it belongs to the recruiter.
   * 
   * @param {Object} req - Express request object
   * @param {string} req.params.id - Job ID
   * @param {Object} res - Express response object
   * 
   * @returns {Object} JSON success or error
   */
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

/**
   * @function updateApplicantStatus
   * @description Updates the application status of a specific student for a specific job.
   *
   * @param {Object} req - Express request object
   * @param {string} req.params.id - Job ID
   * @param {string} req.params.applicantId - Applicant (student) ID
   * @param {Object} req.body - Contains new status value
   * @param {number} req.body.status - Status code (0 = Pending, 1 = Accepted, 2 = Rejected)
   * @param {Object} res - Express response object
   * @returns {Object} JSON with updated applicant data or error message
   */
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
