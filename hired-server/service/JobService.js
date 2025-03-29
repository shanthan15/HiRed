import JobModel from "../models/Job.js";
import UniversityModel from "../models/University.js";
import { createJobNotifications } from './notificationservice.js';
import StudentModel from "../models/Students.js";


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

  static async getAllJobs() {
    return await JobModel.find();
  }

  static async getJobById(id) {
    return await JobModel.findById(id);
  }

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

  static async updateJob(id, jobData) {
    return await JobModel.findByIdAndUpdate(id, jobData, { new: true });
  }

  static async deleteJob(id) {
    return await JobModel.findByIdAndDelete(id);
  }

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

  static async getAppliedJobs(studentId) {
    return await JobModel.find({ applicants: studentId });
  }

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

  static async getJobsByUniversityId(universityId) {
    const jobs = await JobModel.find({ university: universityId });
    return jobs;
  }
  

}

export default JobService;
