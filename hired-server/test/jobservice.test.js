import mongoose from "mongoose";
import JobService from "../service/JobService.js";
import JobModel from "../models/Job.js";
import UniversityModel from "../models/University.js";
import StudentModel from "../models/Students.js";
import { createJobNotifications } from "../service/notificationservice.js";
import { jest } from '@jest/globals';

jest.mock("../models/Job.js");
jest.mock("../models/University.js");
jest.mock("../models/Students.js");
jest.mock("../service/notificationservice.js");

describe("JobService", () => {
  const mockStudentId = new mongoose.Types.ObjectId().toString();
  const mockJobId = new mongoose.Types.ObjectId().toString();

  afterEach(() => {
    jest.clearAllMocks();
  });

  // markJobAsApplied
  describe("markJobAsApplied", () => {
    it("should throw an error if job is not found", async () => {
      JobModel.findById.mockResolvedValue(null);
      await expect(JobService.markJobAsApplied(mockJobId, mockStudentId)).rejects.toThrow("Job not found");
    });

    it("should add student to applicants if not already applied", async () => {
      const mockJob = {
        applicants: [],
        save: jest.fn().mockResolvedValue({ applicants: [mockStudentId] }),
      };
      JobModel.findById.mockResolvedValue(mockJob);
      const updatedJob = await JobService.markJobAsApplied(mockJobId, mockStudentId);
      expect(mockJob.applicants).toContain(mockStudentId);
      expect(mockJob.save).toHaveBeenCalled();
      expect(updatedJob.applicants).toContain(mockStudentId);
    });

    it("should not add student again if already applied", async () => {
      const mockJob = {
        applicants: [mockStudentId],
        save: jest.fn().mockResolvedValue({ applicants: [mockStudentId] }),
      };
      JobModel.findById.mockResolvedValue(mockJob);
      const updatedJob = await JobService.markJobAsApplied(mockJobId, mockStudentId);
      expect(mockJob.applicants.length).toBe(1);
      expect(mockJob.save).toHaveBeenCalled();
      expect(updatedJob.applicants).toContain(mockStudentId);
    });
  });

  // getJobsForStudent
  describe("getJobsForStudent", () => {
    it("should return jobs with applied true if student is in applicants", async () => {
      const jobs = [{ _id: mockJobId, applicants: [mockStudentId] }];
      JobModel.find.mockReturnValue({ lean: jest.fn().mockResolvedValue(jobs) });
      const result = await JobService.getJobsForStudent(mockStudentId);
      expect(result[0].applied).toBe(true);
    });

    it("should return jobs with applied false if student is not in applicants", async () => {
      const jobs = [{ _id: mockJobId, applicants: [] }];
      JobModel.find.mockReturnValue({ lean: jest.fn().mockResolvedValue(jobs) });
      const result = await JobService.getJobsForStudent(mockStudentId);
      expect(result[0].applied).toBe(false);
    });
  });

  // createJobWithNotifications
  describe("createJobWithNotifications", () => {
    it("should throw error if university is not found", async () => {
      UniversityModel.findOne.mockResolvedValue(null);
      await expect(JobService.createJobWithNotifications("FakeUni", {})).rejects.toThrow("University not found!");
    });

    it("should create job and send notifications", async () => {
      const uni = { _id: new mongoose.Types.ObjectId(), name: "Dal" };
      const savedJob = { _id: new mongoose.Types.ObjectId(), title: "Dev Intern" };
      UniversityModel.findOne.mockResolvedValue(uni);
      JobModel.prototype.save = jest.fn().mockResolvedValue(savedJob);
      createJobNotifications.mockResolvedValue(true);
      const result = await JobService.createJobWithNotifications(uni.name, { title: "Dev Intern" });
      expect(result.job).toEqual(savedJob);
      expect(createJobNotifications).toHaveBeenCalledWith(savedJob._id, uni._id, uni.name, { title: "Dev Intern" });
    });

    it("should return job and error if notification fails", async () => {
      const uni = { _id: new mongoose.Types.ObjectId(), name: "Dal" };
      const savedJob = { _id: new mongoose.Types.ObjectId(), title: "Dev Intern" };
      UniversityModel.findOne.mockResolvedValue(uni);
      JobModel.prototype.save = jest.fn().mockResolvedValue(savedJob);
      createJobNotifications.mockRejectedValue(new Error("Notify error"));
      const result = await JobService.createJobWithNotifications(uni.name, { title: "Dev Intern" });
      expect(result.job).toEqual(savedJob);
      expect(result.notificationError.message).toBe("Notify error");
    });
  });

  // updateJob
  describe("updateJob", () => {
    it("should call findByIdAndUpdate and return updated job", async () => {
      const updated = { title: "Updated" };
      JobModel.findByIdAndUpdate.mockResolvedValue(updated);
      const result = await JobService.updateJob(mockJobId, updated);
      expect(result).toEqual(updated);
    });
  });

  // deleteJob
  describe("deleteJob", () => {
    it("should call findByIdAndDelete and return deleted job", async () => {
      const deleted = { title: "Deleted" };
      JobModel.findByIdAndDelete.mockResolvedValue(deleted);
      const result = await JobService.deleteJob(mockJobId);
      expect(result).toEqual(deleted);
    });
  });

  // applyToJob
  describe("applyToJob", () => {
    it("should throw if job not found", async () => {
      JobModel.findById.mockResolvedValue(null);
      await expect(JobService.applyToJob(mockJobId, mockStudentId)).rejects.toThrow("Job not found");
    });

    it("should throw if student not found", async () => {
      JobModel.findById.mockResolvedValue({});
      StudentModel.findById.mockResolvedValue(null);
      await expect(JobService.applyToJob(mockJobId, mockStudentId)).rejects.toThrow("Student not found");
    });

    it("should throw if already applied", async () => {
      JobModel.findById.mockResolvedValue({ applicants: [mockStudentId] });
      StudentModel.findById.mockResolvedValue({});
      await expect(JobService.applyToJob(mockJobId, mockStudentId)).rejects.toThrow("Already applied");
    });

    it("should apply to job if not applied", async () => {
      const mockJob = {
        applicants: [],
        save: jest.fn().mockResolvedValue({ applicants: [mockStudentId] }),
      };
      JobModel.findById.mockResolvedValue(mockJob);
      StudentModel.findById.mockResolvedValue({});
      const result = await JobService.applyToJob(mockJobId, mockStudentId);
      expect(result.applicants).toContain(mockStudentId);
      expect(mockJob.save).toHaveBeenCalled();
    });
  });

  // getAppliedJobs
  describe("getAppliedJobs", () => {
    it("should return applied jobs", async () => {
      const jobs = [{ title: "Applied Job" }];
      JobModel.find.mockResolvedValue(jobs);
      const result = await JobService.getAppliedJobs(mockStudentId);
      expect(result).toEqual(jobs);
    });
  });

  // getJobsByUniversityId
  describe("getJobsByUniversityId", () => {
    it("should return jobs for university", async () => {
      const uniId = new mongoose.Types.ObjectId();
      const jobs = [{ title: "University Job" }];
      JobModel.find.mockResolvedValue(jobs);
      const result = await JobService.getJobsByUniversityId(uniId);
      expect(result).toEqual(jobs);
    });
  });

    // createJobWithNotifications - universityName not provided
    describe("createJobWithNotifications (no university)", () => {
      it("should create job when universityName is not provided", async () => {
        const savedJob = { _id: new mongoose.Types.ObjectId(), title: "Remote Role" };
        JobModel.prototype.save = jest.fn().mockResolvedValue(savedJob);
        createJobNotifications.mockResolvedValue(true);
  
        const result = await JobService.createJobWithNotifications(null, { title: "Remote Role" });
        expect(result.job).toEqual(savedJob);
        expect(createJobNotifications).toHaveBeenCalledWith(savedJob._id, null, null, { title: "Remote Role" });
      });
    });
  
    // getJobsForStudentUniversity
    describe("getJobsForStudentUniversity", () => {
      it("should throw if student is not found", async () => {
        StudentModel.findById.mockReturnValue({ populate: jest.fn().mockResolvedValue(null) });
        await expect(JobService.getJobsForStudentUniversity(mockStudentId)).rejects.toThrow("Student not found");
      });
  
      it("should throw if student has no university", async () => {
        const mockStudent = { _id: mockStudentId, university: null };
        StudentModel.findById.mockReturnValue({ populate: jest.fn().mockResolvedValue(mockStudent) });
        await expect(JobService.getJobsForStudentUniversity(mockStudentId)).rejects.toThrow("Student is not associated with any university");
      });
  
      it("should return jobs for student's university", async () => {
        const uniId = new mongoose.Types.ObjectId();
        const mockStudent = { _id: mockStudentId, university: { _id: uniId } };
        const mockJobs = [{ title: "Uni Specific Job" }];
  
        StudentModel.findById.mockReturnValue({ populate: jest.fn().mockResolvedValue(mockStudent) });
        JobModel.find.mockResolvedValue(mockJobs);
  
        const result = await JobService.getJobsForStudentUniversity(mockStudentId);
        expect(result).toEqual(mockJobs);
      });
    });  
});
