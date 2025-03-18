// test/RecruiterJobService.test.js
import { jest } from '@jest/globals';
import RecruiterJobService from '../services/recruiterJobService.js';

// --- Create explicit mock objects for the dependency ---
const mockFind = jest.fn();
const mockFindOne = jest.fn();
const mockFindByIdAndUpdate = jest.fn();
const mockFindByIdAndDelete = jest.fn();

const mockRecruiterJobModel = {
  find: mockFind,
  findOne: mockFindOne,
  findByIdAndUpdate: mockFindByIdAndUpdate,
  findByIdAndDelete: mockFindByIdAndDelete
};

describe('RecruiterJobService', () => {
  let service;
  const validRecruiterId = '507f191e810c19729de860ea';
  const validJobId = '507f191e810c19729de860ec';
  
  beforeEach(() => {
    // 4. Inject the mock dependency.
    service = new RecruiterJobService(mockRecruiterJobModel);
    jest.clearAllMocks();
  });
  
  it('should return jobs for the given recruiterId', async () => {
    // 5. Explicit promise implementation.
    mockFind.mockImplementation(() => ({
      populate: () => Promise.resolve([{ id: 1 }, { id: 2 }])
    }));
    
    const result = await service.getJobsByRecruiterId(validRecruiterId);
    
    // 7. Assertions.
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
});
