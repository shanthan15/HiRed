// test/RecruiterJobService.test.js
import { jest } from '@jest/globals';
import RecruiterJobService from '../services/recruiterJobService.js';

// Create explicit mock functions for static methods
const mockFind = jest.fn();
const mockFindOne = jest.fn();
const mockFindById = jest.fn();
const mockFindByIdAndUpdate = jest.fn();
const mockFindByIdAndDelete = jest.fn();
const mockSave = jest.fn();

// Create a mock constructor for the model
const MockRecruiterJobModel = jest.fn(function (jobData) {
  this.jobData = jobData;
});
MockRecruiterJobModel.prototype.save = mockSave;

// Attach static methods to the constructor
MockRecruiterJobModel.find = mockFind;
MockRecruiterJobModel.findOne = mockFindOne;
MockRecruiterJobModel.findById = mockFindById;
MockRecruiterJobModel.findByIdAndUpdate = mockFindByIdAndUpdate;
MockRecruiterJobModel.findByIdAndDelete = mockFindByIdAndDelete;

describe('RecruiterJobService', () => {
  let service;
  const validRecruiterId = '507f191e810c19729de860ea';
  const validJobId = '507f191e810c19729de860ec';
  const validStudentId = '507f1f77bcf86cd799439011';
  
  beforeEach(() => {
    // Inject the mock dependency.
    service = new RecruiterJobService(MockRecruiterJobModel);
    jest.clearAllMocks();
  });
  
  it('should return jobs for the given recruiterId', async () => {
    mockFind.mockImplementation(() => ({
      populate: () => Promise.resolve([{ id: 1 }, { id: 2 }])
    }));
    
    const result = await service.getJobsByRecruiterId(validRecruiterId);
    
    expect(mockFind).toHaveBeenCalledWith({ recruiterId: validRecruiterId });
    expect(result).toEqual([{ id: 1 }, { id: 2 }]);
  }, 10000);
  
  it('should return the job for the given jobId and recruiterId', async () => {
    mockFindOne.mockImplementation(() => ({
      populate: () => Promise.resolve({ id: validJobId })
    }));
    
    const result = await service.getJobByIdAndRecruiterId(validJobId, validRecruiterId);
    expect(mockFindOne).toHaveBeenCalledWith({ _id: validJobId, recruiterId: validRecruiterId });
    expect(result).toEqual({ id: validJobId });
  }, 10000);
  
  it('should return true if the job exists for the recruiter', async () => {
    mockFindOne.mockImplementation(() => Promise.resolve({ id: validJobId }));
    
    const result = await service.jobExistsForRecruiter(validJobId, validRecruiterId);
    expect(mockFindOne).toHaveBeenCalledWith({ _id: validJobId, recruiterId: validRecruiterId });
    expect(result).toBe(true);
  }, 10000);
  
  it('should return false if the job does not exist for the recruiter', async () => {
    mockFindOne.mockImplementation(() => Promise.resolve(null));
    
    const result = await service.jobExistsForRecruiter(validJobId, validRecruiterId);
    expect(mockFindOne).toHaveBeenCalledWith({ _id: validJobId, recruiterId: validRecruiterId });
    expect(result).toBe(false);
  }, 10000);
  
  it('should create a new job and return the saved job', async () => {
    const jobData = { title: 'New Job', recruiterId: validRecruiterId };
    const savedJob = { ...jobData, applicantCount: 0, applicants: [] };
    
    // Set up the save method to resolve to the saved job
    mockSave.mockResolvedValue(savedJob);
    
    const result = await service.createJob(jobData);
    
    // Verify that the model constructor was called with the proper data and default fields added.
    expect(MockRecruiterJobModel).toHaveBeenCalledWith({
      ...jobData,
      applicantCount: 0,
      applicants: []
    });
    expect(mockSave).toHaveBeenCalled();
    expect(result).toEqual(savedJob);
  }, 10000);
  
  it('should update and return the job', async () => {
    const jobData = { title: 'Updated Title' };
    mockFindByIdAndUpdate.mockImplementation(() => Promise.resolve({ _id: validJobId, ...jobData }));
    
    const result = await service.updateJob(validJobId, jobData);
    expect(mockFindByIdAndUpdate).toHaveBeenCalledWith(validJobId, jobData, { new: true });
    expect(result).toEqual({ _id: validJobId, ...jobData });
  }, 10000);
  
  it('should delete and return the job', async () => {
    mockFindByIdAndDelete.mockImplementation(() => Promise.resolve({ _id: validJobId }));
    
    const result = await service.deleteJob(validJobId);
    expect(mockFindByIdAndDelete).toHaveBeenCalledWith(validJobId);
    expect(result).toEqual({ _id: validJobId });
  }, 10000);
  
  it('should return all active jobs', async () => {
    mockFind.mockImplementation(() => ({
      populate: () => Promise.resolve([{ id: 3 }, { id: 4 }])
    }));
    
    const result = await service.getAllActiveJobs();
    expect(mockFind).toHaveBeenCalledWith({ status: "Active" });
    expect(result).toEqual([{ id: 3 }, { id: 4 }]);
  }, 10000);
  
  it('should return a job by its id', async () => {
    mockFindById.mockImplementation(() => ({
      populate: () => Promise.resolve({ id: validJobId })
    }));
    
    const result = await service.getJobById(validJobId);
    expect(mockFindById).toHaveBeenCalledWith(validJobId);
    expect(result).toEqual({ id: validJobId });
  }, 10000);
  
  it('should add an applicant to the job and increment applicantCount', async () => {
    const updatedJob = { _id: validJobId, applicants: [validStudentId], applicantCount: 1 };
    mockFindByIdAndUpdate.mockImplementation(() => Promise.resolve(updatedJob));
    
    const result = await service.addApplicant(validJobId, validStudentId);
    expect(mockFindByIdAndUpdate).toHaveBeenCalledWith(
      validJobId,
      { 
        $addToSet: { applicants: validStudentId },
        $inc: { applicantCount: 1 }
      },
      { new: true }
    );
    expect(result).toEqual(updatedJob);
  }, 10000);
  
  describe('updateApplicantStatus', () => {
    const applicantId = validStudentId;
    
    it('should update applicant status successfully', async () => {
      const fakeJob = {
        _id: validJobId,
        recruiterId: validRecruiterId,
        applicants: [
          { studentId: applicantId, status: 0 },
          { studentId: 'anotherId', status: 0 }
        ],
        save: jest.fn().mockResolvedValue(true)
      };
      mockFindOne.mockResolvedValue(fakeJob);
      
      const newStatus = 1;
      const result = await service.updateApplicantStatus(validJobId, validRecruiterId, applicantId, newStatus);
      
      // Verify that the applicant's status was updated and that the job was saved.
      expect(fakeJob.applicants.find(app => app.studentId.toString() === applicantId).status).toBe(newStatus);
      expect(fakeJob.save).toHaveBeenCalled();
      expect(result).toEqual(expect.objectContaining({ studentId: applicantId, status: newStatus }));
    }, 10000);
    
    it('should throw an error if job not found', async () => {
      mockFindOne.mockResolvedValue(null);
      
      await expect(service.updateApplicantStatus(validJobId, validRecruiterId, applicantId, 1))
        .rejects
        .toThrow("Job not found or unauthorized");
    }, 10000);
    
    it('should throw an error if applicant not found', async () => {
      const fakeJob = {
        _id: validJobId,
        recruiterId: validRecruiterId,
        applicants: [],
        save: jest.fn()
      };
      mockFindOne.mockResolvedValue(fakeJob);
      
      await expect(service.updateApplicantStatus(validJobId, validRecruiterId, applicantId, 1))
        .rejects
        .toThrow("Applicant not found");
    }, 10000);
  });
});
