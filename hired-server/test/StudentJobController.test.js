import StudentJobController from '../controllers/studentJobController.js';
import RecruiterJobService from '../services/recruiterJobService.js';
import UniversityService from '../services/universityService.js';

jest.mock('../services/recruiterJobService.js');
jest.mock('../services/universityService.js');

describe('StudentJobController', () => {
  let controller;
  let mockReq;
  let mockRes;

  beforeEach(() => {
    controller = new StudentJobController();
    mockReq = { params: {}, user: {} };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    
    // Reset all mocks
    RecruiterJobService.mockClear();
    UniversityService.mockClear();
  });

  describe('getAllUniversities', () => {
    it('should return list of universities', async () => {
      const mockData = [{ id: 1, name: 'University 1' }];
      UniversityService.prototype.getAllUniversitiesForDropdown.mockResolvedValue(mockData);

      await controller.getAllUniversities(mockReq, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith(mockData);
      expect(mockRes.status).not.toHaveBeenCalled();
    });

    it('should handle errors when fetching universities', async () => {
      const error = new Error('Database error');
      UniversityService.prototype.getAllUniversitiesForDropdown.mockRejectedValue(error);

      await controller.getAllUniversities(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Failed to fetch universities' });
    });
  });

  describe('getAllJobs', () => {
    it('should return active jobs', async () => {
      const mockJobs = [{ id: 1, title: 'Developer' }];
      RecruiterJobService.prototype.getAllActiveJobs.mockResolvedValue(mockJobs);

      await controller.getAllJobs(mockReq, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith(mockJobs);
      expect(mockRes.status).not.toHaveBeenCalled();
    });

    it('should handle errors when fetching jobs', async () => {
      const error = new Error('Service error');
      RecruiterJobService.prototype.getAllActiveJobs.mockRejectedValue(error);

      await controller.getAllJobs(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Error fetching jobs',
        error: 'Service error'
      });
    });
  });

  describe('getJobById', () => {
    it('should return active job', async () => {
      const mockJob = { id: 1, status: 'Active' };
      mockReq.params.id = '1';
      RecruiterJobService.prototype.getJobById.mockResolvedValue(mockJob);

      await controller.getJobById(mockReq, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith(mockJob);
    });

    it('should return 404 if job not found', async () => {
      mockReq.params.id = '999';
      RecruiterJobService.prototype.getJobById.mockResolvedValue(null);

      await controller.getJobById(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Job not found' });
    });

    it('should return 403 for inactive job', async () => {
      const mockJob = { id: 1, status: 'Inactive' };
      RecruiterJobService.prototype.getJobById.mockResolvedValue(mockJob);

      await controller.getJobById(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(403);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'This job is no longer active' });
    });

    it('should handle service errors', async () => {
      mockReq.params.id = '1';
      const error = new Error('Database error');
      RecruiterJobService.prototype.getJobById.mockRejectedValue(error);

      await controller.getJobById(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Error fetching job',
        error: 'Database error'
      });
    });
  });

  describe('applyForJob', () => {
    beforeEach(() => {
      mockReq.params.id = '1';
      mockReq.user.id = 'student123';
    });

    it('should successfully apply for job', async () => {
      const mockJob = { 
        id: 1, 
        status: 'Active', 
        applicants: [] 
      };
      
      RecruiterJobService.prototype.getJobById
        .mockResolvedValueOnce(mockJob) // Initial check
        .mockResolvedValueOnce(mockJob); // After update
      
      RecruiterJobService.prototype.addApplicant.mockResolvedValue(true);

      await controller.applyForJob(mockReq, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith({ 
        message: 'Application submitted successfully' 
      });
    });
  });
});