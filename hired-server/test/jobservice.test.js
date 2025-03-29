import mongoose from "mongoose";
import JobService from "../service/JobService.js";
import JobModel from "../models/Job.js";
import { jest } from '@jest/globals';

jest.mock("../models/Job.js");

describe("JobService", () => {
  const mockStudentId = new mongoose.Types.ObjectId().toString();
  const mockJobId = new mongoose.Types.ObjectId().toString();

  afterEach(() => {
    jest.clearAllMocks();
  });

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

  describe("getJobsForStudent", () => {
    it("should return jobs with applied true if student is in applicants", async () => {
      const jobs = [
        {
          _id: mockJobId,
          applicants: [mockStudentId],
        },
      ];

      JobModel.find.mockReturnValue({
        lean: jest.fn().mockResolvedValue(jobs),
      });

      const result = await JobService.getJobsForStudent(mockStudentId);
      expect(result[0].applied).toBe(true);
    });

    it("should return jobs with applied false if student is not in applicants", async () => {
      const jobs = [
        {
          _id: mockJobId,
          applicants: [],
        },
      ];

      JobModel.find.mockReturnValue({
        lean: jest.fn().mockResolvedValue(jobs),
      });

      const result = await JobService.getJobsForStudent(mockStudentId);
      expect(result[0].applied).toBe(false);
    });
  });
});
