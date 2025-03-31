import { applyToRecruiterJob, getAppliedRecruiterJobs } from '../controllers/recruiterApplyJobController.js';
import RecruiterJobModel from '../models/RecruiterJob.js';
import mongoose from 'mongoose';

// Proper mongoose mock
jest.mock('mongoose', () => {
  const actualMongoose = jest.requireActual('mongoose');
  return {
    ...actualMongoose,
    Types: {
      ...actualMongoose.Types,
      ObjectId: actualMongoose.Types.ObjectId
    }
  };
});

// Improved model mock
jest.mock('../models/RecruiterJob.js', () => ({
  find: jest.fn(),
  findById: jest.fn().mockImplementation((id) => ({
    applicants: [],
    save: jest.fn().mockResolvedValue(true),
    applicantCount: 0,
    toObject: () => ({ _id: id })
  }))
}));

describe('RecruiterJobController', () => {
  let req, res;

  beforeEach(() => {
    req = {
      user: { id: '507f1f77bcf86cd799439012' }, // Valid ObjectId string
      params: { jobId: '507f1f77bcf86cd799439011' },
      body: { resumePath: '/path/to/resume.pdf' }
    };
    
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    
    // Reset mock implementations
    RecruiterJobModel.findById.mockImplementation((id) => ({
      applicants: [],
      save: jest.fn().mockImplementation(async function() {
        this.applicantCount = this.applicants.length;
        return this;
      }),
      applicantCount: 0,
      toObject: () => ({ _id: id })
    }));
  });

  describe('applyToRecruiterJob', () => {
    it('should successfully add application', async () => {
      const mockJob = {
        applicants: [],
        applicantCount: 0,
        save: jest.fn().mockImplementation(async function() {
          this.applicantCount = this.applicants.length;
          return this;
        })
      };
      
      RecruiterJobModel.findById.mockResolvedValue(mockJob);

      await applyToRecruiterJob(req, res);

      // Verify the applicants array was modified
      expect(mockJob.applicants).toHaveLength(1);
      expect(mockJob.applicantCount).toBe(1);
      expect(res.json).toHaveBeenCalledWith({
        message: "Application submitted successfully",
        applicationStatus: 0
      });
    });
  });

  describe('getAppliedRecruiterJobs', () => {
    it('should query with ObjectId', async () => {
      await getAppliedRecruiterJobs(req, res);
      
      expect(RecruiterJobModel.find).toHaveBeenCalledWith({
        'applicants.studentId': expect.any(mongoose.Types.ObjectId)
      });
    });
  });
});