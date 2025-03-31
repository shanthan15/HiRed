import StudentService from "../services/RecruiterStudentService.js";
import RecruiterJobModel from "../models/RecruiterJob.js";

/**
 * @class RecruiterStudentController
 * @description Controller to handle operations related to recruiter viewing job applicants.
 */
class RecruiterStudentController {
  /**
   * @function getJobApplicants
   * @description Retrieves a list of students who have applied to a specific job posted by the recruiter.
   *
   * @param {Object} req - Express request object
   * @param {string} req.params.jobId - ID of the job
   * @param {Object} req.user - Authenticated recruiter object
   * @param {string} req.user.id - ID of the recruiter
   * @param {Object} res - Express response object
   *
   * @returns {Object} JSON array of applicant student data or error message
   */
  async getJobApplicants(req, res) {
    try {
      const { jobId } = req.params;
      const recruiterId = req.user.id;

      // Verify the job belongs to this recruiter
      const job = await RecruiterJobModel.findOne({ 
        _id: jobId, 
        recruiterId 
      });

      if (!job) {
        return res.status(404).json({ message: "Job not found or not authorized" });
      }

      if (!job.applicants || job.applicants.length === 0) {
        return res.json({ applicants: [] });
      }

      // Extract only the studentId from each applicant object
      const studentIds = job.applicants.map(app => app.studentId);
      const studentService = new StudentService();
      const applicants = await studentService.getStudentsByIds(studentIds);
      
      return res.json({ applicants });
    } catch (error) {
      console.error("Error fetching job applicants:", error);
      return res.status(500).json({ 
        message: "Error fetching applicants", 
        error: error.message 
      });
    }
  }

  /**
   * @function getApplicantDetails
   * @description Retrieves detailed information about a specific applicant for a specific job.
   *
   * @param {Object} req - Express request object
   * @param {string} req.params.jobId - ID of the job
   * @param {string} req.params.applicantId - ID of the applicant (student)
   * @param {Object} req.user - Authenticated recruiter object
   * @param {string} req.user.id - ID of the recruiter
   * @param {Object} res - Express response object
   *
   * @returns {Object} JSON object with student details or error message
   */
  async getApplicantDetails(req, res) {
    try {
      const { jobId, applicantId } = req.params;
      const recruiterId = req.user.id;

      // Verify the job belongs to this recruiter and contains this applicant
      const job = await RecruiterJobModel.findOne({ 
        _id: jobId, 
        recruiterId,
        applicants: { $in: [applicantId] }
      });

      if (!job) {
        return res.status(404).json({ 
          message: "Job not found or applicant not associated with this job" 
        });
      }

      // Get the student details
      const studentService = new StudentService();
      const applicant = await studentService.getStudentById(applicantId);
      
      return res.json({ applicant });
    } catch (error) {
      console.error("Error fetching applicant details:", error);
      return res.status(500).json({ 
        message: "Error fetching applicant details", 
        error: error.message 
      });
    }
  }
}

export default new RecruiterStudentController();
