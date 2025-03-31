import UniversityRecruiterJobController from '../controllers/universityRecruiterJobController.js';
import RecruiterJobModel from '../models/RecruiterJob.js';

jest.mock('../models/RecruiterJob.js');

describe('UniversityRecruiterJobController Integration Tests', () => {
  let controller;
  const mockUniversityId = 'uni123';
  const mockJobId = 'job123';
  const mockJob = {
    _id: mockJobId,
    title: 'Developer',
    status: 'Active',
    selectedUniversities: [mockUniversityId],
    populate: jest.fn().mockReturnThis()
  };

  const createMockRes = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  });

  beforeEach(() => {
    controller = new UniversityRecruiterJobController();
    jest.clearAllMocks();
  });

  describe('getRecruiterJobsForUniversity', () => {
    it('should fetch active jobs for university', async () => {
      const req = { params: { universityId: mockUniversityId } };
      const res = createMockRes();

      RecruiterJobModel.find.mockReturnValue({
        populate: jest.fn().mockResolvedValue([mockJob])
      });

      await controller.getRecruiterJobsForUniversity(req, res);

      expect(RecruiterJobModel.find).toHaveBeenCalledWith({
        selectedUniversities: mockUniversityId,
        status: "Active"
      });
      expect(res.json).toHaveBeenCalledWith([mockJob]);
    });

    it('should require university ID', async () => {
      const req = { params: {} };
      const res = createMockRes();

      await controller.getRecruiterJobsForUniversity(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe('getRecruiterJobById', () => {
    it('should fetch job details', async () => {
      const req = { params: { id: mockJobId } };
      const res = createMockRes();

      RecruiterJobModel.findById.mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockJob)
      });

      await controller.getRecruiterJobById(req, res);
      expect(res.json).toHaveBeenCalledWith(mockJob);
    });

    it('should handle missing job ID', async () => {
      const req = { params: {} };
      const res = createMockRes();

      await controller.getRecruiterJobById(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe('updateRecruiterJob', () => {
    it('should update job details', async () => {
      const req = { 
        params: { id: mockJobId },
        body: { title: 'Updated Title' }
      };
      const res = createMockRes();

      RecruiterJobModel.findByIdAndUpdate.mockResolvedValue(mockJob);
      
      await controller.updateRecruiterJob(req, res);
      expect(res.json).toHaveBeenCalledWith(mockJob);
    });
  });

  describe('deleteRecruiterJob', () => {
    it('should delete existing job', async () => {
      const req = { params: { id: mockJobId } };
      const res = createMockRes();

      RecruiterJobModel.findByIdAndDelete.mockResolvedValue(mockJob);
      
      await controller.deleteRecruiterJob(req, res);
      expect(res.json).toHaveBeenCalledWith({ 
        message: "Job deleted successfully" 
      });
    });
  });
});