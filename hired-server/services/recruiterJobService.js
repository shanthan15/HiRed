// services/RecruiterJobService.js
import RecruiterJobModel from "../models/RecruiterJob.js";

class RecruiterJobService {
  constructor(RecruiterJobModelDependency = RecruiterJobModel) {
    // Allow dependency injection for testing
    this.RecruiterJobModel = RecruiterJobModelDependency;
  }

/**
   * Get all jobs posted by a specific recruiter.
   * @param {string} recruiterId - ID of the recruiter.
   * @returns {Promise<Array>} - Array of job documents.
   */

  async getJobsByRecruiterId(recruiterId) {
    return await this.RecruiterJobModel.find({ recruiterId })
      .populate('selectedUniversities', 'name');
  }

   /**
   * Get a specific job by job ID and recruiter ID.
   * @param {string} jobId - Job ID.
   * @param {string} recruiterId - Recruiter ID.
   * @returns {Promise<Object|null>} - Job document if found.
   */

  async getJobByIdAndRecruiterId(jobId, recruiterId) {
    return await this.RecruiterJobModel.findOne({
      _id: jobId,
      recruiterId: recruiterId
    }).populate('selectedUniversities', 'name');
  }

    /**
   * Check if a job exists for a recruiter.
   * @param {string} jobId - Job ID.
   * @param {string} recruiterId - Recruiter ID.
   * @returns {Promise<boolean>} - True if job exists, false otherwise.
   */

  async jobExistsForRecruiter(jobId, recruiterId) {
    const job = await this.RecruiterJobModel.findOne({
      _id: jobId,
      recruiterId: recruiterId
    });
    return !!job;
  }

 /**
   * Create a new recruiter job.
   * @param {Object} jobData - Data for the job.
   * @returns {Promise<Object>} - Created job document.
   */

  async createJob(jobData) {
    const newJob = new this.RecruiterJobModel({
      ...jobData,
      applicantCount: 0,
      applicants: [] // Initialize empty applicants array
    });
    
    return await newJob.save();
  }

   /**
   * Update a job by ID.
   * @param {string} jobId - Job ID.
   * @param {Object} jobData - Fields to update.
   * @returns {Promise<Object|null>} - Updated job document.
   */

  async updateJob(jobId, jobData) {
    return await this.RecruiterJobModel.findByIdAndUpdate(
      jobId,
      jobData,
      { new: true }
    );
  }

   /**
   * Delete a job by ID.
   * @param {string} jobId - Job ID.
   * @returns {Promise<Object|null>} - Deleted job document.
   */

  async deleteJob(jobId) {
    return await this.RecruiterJobModel.findByIdAndDelete(jobId);
  }

  async getAllActiveJobs() {
    return await this.RecruiterJobModel.find({ status: "Active" })
      .populate('selectedUniversities', 'name');
  }

   /**
   * Get a single job by ID.
   * @param {string} jobId - Job ID.
   * @returns {Promise<Object|null>} - Job document.
   */
  
  async getJobById(jobId) {
    return await this.RecruiterJobModel.findById(jobId)
      .populate('selectedUniversities', 'name');
  }
  

  /**
   * Add a student to the applicants list for a job.
   * @param {string} jobId - Job ID.
   * @param {string} studentId - Student ID.
   * @returns {Promise<Object|null>} - Updated job document.
   */

  async addApplicant(jobId, studentId) {
    return await this.RecruiterJobModel.findByIdAndUpdate(
      jobId,
      { 
        $addToSet: { applicants: studentId },
        $inc: { applicantCount: 1 }
      },
      { new: true }
    );
  }

  // New method: Update an applicant's status (0 = Pending, 1 = Accepted, 2 = Rejected)

 /**
   * Update the status of a specific applicant (0 = Pending, 1 = Accepted, 2 = Rejected).
   * @param {string} jobId - Job ID.
   * @param {string} recruiterId - Recruiter ID.
   * @param {string} applicantId - Student ID of the applicant.
   * @param {number} newStatus - New status code.
   * @returns {Promise<Object>} - Updated applicant object.
   * @throws Will throw an error if job or applicant is not found.
   */

  async updateApplicantStatus(jobId, recruiterId, applicantId, newStatus) {
    // Ensure the job belongs to the recruiter
    const job = await this.RecruiterJobModel.findOne({ _id: jobId, recruiterId });
    if (!job) {
      throw new Error("Job not found or unauthorized");
    }

    // Find the applicant by comparing string values
    const applicant = job.applicants.find(app => app.studentId.toString() === applicantId);
    if (!applicant) {
      throw new Error("Applicant not found");
    }

    // Update status and save
    applicant.status = newStatus;
    await job.save();
    return applicant;
  }

  async getJobsForUniversity(universityId) {
    return await this.RecruiterJobModel.find({ 
      selectedUniversities: universityId,
      status: "Active"
    }).populate('selectedUniversities', 'name');
  }
}

export default RecruiterJobService;
