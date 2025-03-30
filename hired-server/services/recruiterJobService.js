// services/RecruiterJobService.js
import RecruiterJobModel from "../models/RecruiterJob.js";

class RecruiterJobService {
  constructor(RecruiterJobModelDependency = RecruiterJobModel) {
    // Allow dependency injection for testing
    this.RecruiterJobModel = RecruiterJobModelDependency;
  }

  async getJobsByRecruiterId(recruiterId) {
    return await this.RecruiterJobModel.find({ recruiterId })
      .populate('selectedUniversities', 'name');
  }

  async getJobByIdAndRecruiterId(jobId, recruiterId) {
    return await this.RecruiterJobModel.findOne({
      _id: jobId,
      recruiterId: recruiterId
    }).populate('selectedUniversities', 'name');
  }

  async jobExistsForRecruiter(jobId, recruiterId) {
    const job = await this.RecruiterJobModel.findOne({
      _id: jobId,
      recruiterId: recruiterId
    });
    return !!job;
  }

  async createJob(jobData) {
    const newJob = new this.RecruiterJobModel({
      ...jobData,
      applicantCount: 0,
      applicants: [] // Initialize empty applicants array
    });
    
    return await newJob.save();
  }

  async updateJob(jobId, jobData) {
    return await this.RecruiterJobModel.findByIdAndUpdate(
      jobId,
      jobData,
      { new: true }
    );
  }

  async deleteJob(jobId) {
    return await this.RecruiterJobModel.findByIdAndDelete(jobId);
  }

  async getAllActiveJobs() {
    return await this.RecruiterJobModel.find({ status: "Active" })
      .populate('selectedUniversities', 'name');
  }
  
  async getJobById(jobId) {
    return await this.RecruiterJobModel.findById(jobId)
      .populate('selectedUniversities', 'name');
  }
  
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
