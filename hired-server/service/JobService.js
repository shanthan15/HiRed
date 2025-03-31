import JobModel from "../models/Job.js";
import UniversityModel from "../models/University.js";
import { createJobNotifications } from './notificationservice.js';
import StudentModel from "../models/Students.js";

/**
 * Service class for managing job-related operations.
 */
class JobService {
  /**
   * Marks a job as applied for the given student.
   * @param {String} jobId - The ID of the job.
   * @param {String} studentId - The ID of the student applying.
   * @returns {Promise<Object>} The updated job document.
   * @throws Will throw an error if the job is not found.
   */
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

  /**
   * Fetches all jobs and marks which ones the student has applied to.
   * @param {String} studentId - ID of the student.
   * @returns {Promise<Array>} List of jobs with applied flag.
   */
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

  /**
   * Retrieves all job listings.
   * @returns {Promise<Array>} List of all jobs.
   */
  static async getAllJobs() {
    return await JobModel.find();
  }

  /**
   * Retrieves a specific job by ID.
   * @param {String} id - Job ID.
   * @returns {Promise<Object>} Job document.
   */
  static async getJobById(id) {
    return await JobModel.findById(id);
  }

  /**
   * Creates a job and sends notifications to relevant users.
   * @param {String} universityName - Name of the associated university.
   * @param {Object} jobDetails - Details of the job.
   * @returns {Promise<Object>} Result containing job and optionally a notification error.
   */
  static async createJobWithNotifications(universityName, jobDetails) {
    let universityId = null;

    if (universityName) {
      const university = await UniversityModel.findOne({ name: universityName });

      if (!university) {
        throw new Error('University not found!');
      }

      universityId = university._id;
    }

    const newJob = new JobModel({
      ...jobDetails,
      university: universityId,
    });

    const savedJob = await newJob.save();

    // --- Notification Logic ---
    try {
      await createJobNotifications(savedJob._id, universityId, universityName, jobDetails);
      return { job: savedJob };
    } catch (notificationError) {
      return {
        job: savedJob,
        notificationError,
      };
    }
  }

  /**
   * Updates an existing job by ID.
   * @param {String} id - Job ID.
   * @param {Object} jobData - Updated job fields.
   * @returns {Promise<Object>} Updated job document.
   */
  static async updateJob(id, jobData) {
    return await JobModel.findByIdAndUpdate(id, jobData, { new: true });
  }

  /**
   * Deletes a job by ID.
   * @param {String} id - Job ID.
   * @returns {Promise<Object>} Deleted job document.
   */
  static async deleteJob(id) {
    return await JobModel.findByIdAndDelete(id);
  }

  /**
   * Applies a student to a job.
   * @param {String} jobId - Job ID.
   * @param {String} studentId - Student ID.
   * @returns {Promise<Object>} Updated job document.
   * @throws If job or student not found or already applied.
   */
  static async applyToJob(jobId, studentId) {
    const job = await JobModel.findById(jobId);
    const student = await StudentModel.findById(studentId);

    if (!job) throw new Error("Job not found");
    if (!student) throw new Error("Student not found");

    if (job.applicants.includes(studentId)) {
      throw new Error("Already applied");
    }

    job.applicants.push(studentId);
    await job.save();

    return job;
  }

  /**
   * Fetches jobs the student has applied to.
   * @param {String} studentId - Student ID.
   * @returns {Promise<Array>} List of applied jobs.
   */
  static async getAppliedJobs(studentId) {
    return await JobModel.find({ applicants: studentId });
  }

  /**
   * Gets jobs associated with the student's university.
   * @param {String} studentId - Student ID.
   * @returns {Promise<Array>} Jobs linked to student's university.
   * @throws If student or university not found.
   */
  static async getJobsForStudentUniversity(studentId) {
    const student = await StudentModel.findById(studentId).populate("university");

    if (!student) {
      throw new Error("Student not found");
    }

    if (!student.university) {
      throw new Error("Student is not associated with any university");
    }

    const universityId = student.university._id;
    const jobs = await JobModel.find({ university: universityId });

    return jobs;
  }

  /**
   * Gets all jobs by university ID.
   * @param {String} universityId - University ID.
   * @returns {Promise<Array>} Jobs linked to the given university.
   */
  static async getJobsByUniversityId(universityId) {
    const jobs = await JobModel.find({ university: universityId });
    return jobs;
  }
}

export default JobService;
