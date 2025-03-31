import StudentJobController from '../controllers/StudentJobController.js';
import RecruiterJobModel from '../models/RecruiterJob.js';
import UniversityModel from '../models/University.js';

jest.mock('../models/RecruiterJob.js');
jest.mock('../models/University.js');

describe('StudentJobController Integration Tests', () => {
  let controller;
  const mockJob = {
    _id: 'job123',
    title: 'Developer',
    status: 'Active',
    applicants: [],
    populate: jest.fn().mockReturnThis()
  };

  const mockUniversity = {
    _id: 'uni123',
    name: 'Test University'
  };

  const createMockRes = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  });

  beforeEach(() => {
    controller = new StudentJobController();
    jest.clearAllMocks();
  });

  describe('getAllUniversities', () => {
    it('should return university list', async () => {
      const req = {};
      const res = createMockRes();

      UniversityModel.find.mockResolvedValue([mockUniversity]);

      await controller.getAllUniversities(req, res);
      
      expect(res.json).toHaveBeenCalledWith([{
        id: 'uni123',
        name: 'Test University'
      }]);
    });
  });

  describe('getAllJobs', () => {
    it('should return active jobs', async () => {
      const req = {};
      const res = createMockRes();

      RecruiterJobModel.find.mockReturnValue({
        populate: jest.fn().mockResolvedValue([mockJob])
      });

      await controller.getAllJobs(req, res);
      
      expect(RecruiterJobModel.find).toHaveBeenCalledWith({ status: "Active" });
      expect(res.json).toHaveBeenCalledWith([mockJob]);
    });
  });

  describe('getJobById', () => {
    it('should return active job', async () => {
      const req = { params: { id: 'job123' } };
      const res = createMockRes();

      RecruiterJobModel.findById.mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockJob)
      });

      await controller.getJobById(req, res);
      
      expect(res.json).toHaveBeenCalledWith(mockJob);
    });

    it('should block inactive job', async () => {
      const req = { params: { id: 'job123' } };
      const res = createMockRes();

      RecruiterJobModel.findById.mockReturnValue({
        populate: jest.fn().mockResolvedValue({ ...mockJob, status: 'Closed' })
      });

      await controller.getJobById(req, res);
      
      expect(res.status).toHaveBeenCalledWith(403);
    });
  });

  
 
});