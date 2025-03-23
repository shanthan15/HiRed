import JobModel from "../models/Job.js";

class JobService {
  static async markJobAsApplied(jobId, studentId) {
    const job = await JobModel.findById(jobId);
    if (!job) {
      throw new Error("Job not found");
    }
  
    // Add the student to the applicants array if not already applied
    const alreadyApplied = job.applicants.some(
      (applicant) => applicant?.toString() === studentId.toString()
    );
  
    if (!alreadyApplied) {
      job.applicants.push(studentId);
    }
  
    await job.save();
    return job;
  }  

  static async getJobsForStudent(studentId) {
    const jobs = await JobModel.find().lean();
  
    return jobs.map(job => {
      const isApplied = Array.isArray(job.applicants) &&
                        job.applicants.some(app => app?.toString() === studentId.toString());
  
      return {
        ...job,
        applied: isApplied
      };
    });
  }  
}

export default JobService;
