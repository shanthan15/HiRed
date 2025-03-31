import RecruiterJobService from "../services/recruiterJobService.js";

/**
 * @class UniversityRecruiterJobController
 * @description Controller for universities to view and manage recruiter jobs accessible to them.
 */
class UniversityRecruiterJobController {
  constructor() {
    /**
     * @property {RecruiterJobService} jobService - Service for recruiter job operations
     */
    this.jobService = new RecruiterJobService();
  }

  /**
   * @function getRecruiterJobsForUniversity
   * @route GET /api/university/:universityId/jobs
   * @description Retrieves all recruiter jobs accessible to the given university.
   *
   * @param {Object} req - Express request object (expects `params.universityId`)
   * @param {Object} res - Express response object
   * @returns {Object} JSON array of recruiter jobs or error
   */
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

  /**
   * @function getRecruiterJobById
   * @route GET /api/university/jobs/:id
   * @description Retrieves details of a specific recruiter job by job ID.
   *
   * @param {Object} req - Express request object (expects `params.id`)
   * @param {Object} res - Express response object
   * @returns {Object} JSON recruiter job details or error
   */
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

/**
   * @function updateRecruiterJob
   * @route PUT /api/university/jobs/:id
   * @description Updates an existing recruiter job with new data.
   *
   * @param {Object} req - Express request object (expects `params.id` and `body`)
   * @param {Object} res - Express response object
   * @returns {Object} JSON updated job or error
   */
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

/**
   * @function deleteRecruiterJob
   * @route DELETE /api/university/jobs/:id
   * @description Deletes a recruiter job by ID.
   *
   * @param {Object} req - Express request object (expects `params.id`)
   * @param {Object} res - Express response object
   * @returns {Object} JSON message confirming deletion or error
   */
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
