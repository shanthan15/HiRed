import UniversityRecruiterJobController from '../controllers/universityRecruiterJobController.js';
import RecruiterJobService from '../services/recruiterJobService.js';

jest.mock('../services/recruiterJobService.js');

describe('UniversityRecruiterJobController', () => {
  let controller;
  let mockReq, mockRes;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new UniversityRecruiterJobController();
    
    mockReq = {
      params: {},
      body: {}
    };
    
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
  });

  describe('getRecruiterJobsForUniversity', () => {
    it('should return jobs for valid university ID', async () => {
      mockReq.params.universityId = 'uni123';
      const mockJobs = [{ id: 1, title: 'Job 1' }];
      RecruiterJobService.prototype.getJobsForUniversity.mockResolvedValue(mockJobs);

      await controller.getRecruiterJobsForUniversity(mockReq, mockRes);

      expect(RecruiterJobService.prototype.getJobsForUniversity)
        .toHaveBeenCalledWith('uni123');
      expect(mockRes.json).toHaveBeenCalledWith(mockJobs);
    });

    it('should return 400 for missing university ID', async () => {
      await controller.getRecruiterJobsForUniversity(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "University ID is required"
      });
    });

    it('should handle service errors', async () => {
      mockReq.params.universityId = 'uni123';
      RecruiterJobService.prototype.getJobsForUniversity.mockRejectedValue(new Error('DB Error'));
      
      await controller.getRecruiterJobsForUniversity(mockReq, mockRes);
      
      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getRecruiterJobById', () => {
    it('should return job details for valid ID', async () => {
      mockReq.params.id = 'job123';
      const mockJob = { id: 'job123', title: 'Test Job' };
      RecruiterJobService.prototype.getJobById.mockResolvedValue(mockJob);

      await controller.getRecruiterJobById(mockReq, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith(mockJob);
    });

    it('should return 400 for missing job ID', async () => {
      await controller.getRecruiterJobById(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('should return 404 for non-existent job', async () => {
      mockReq.params.id = 'invalid123';
      RecruiterJobService.prototype.getJobById.mockResolvedValue(null);
      
      await controller.getRecruiterJobById(mockReq, mockRes);
      
      expect(mockRes.status).toHaveBeenCalledWith(404);
    });
  });

  describe('updateRecruiterJob', () => {
    beforeEach(() => {
      mockReq.params.id = 'job123';
      mockReq.body = { title: 'Updated Title' };
    });

    it('should update job successfully', async () => {
      const mockUpdatedJob = { id: 'job123', title: 'Updated Title' };
      RecruiterJobService.prototype.updateJob.mockResolvedValue(mockUpdatedJob);

      await controller.updateRecruiterJob(mockReq, mockRes);

      expect(RecruiterJobService.prototype.updateJob)
        .toHaveBeenCalledWith('job123', mockReq.body);
      expect(mockRes.json).toHaveBeenCalledWith(mockUpdatedJob);
    });

    it('should return 404 for non-existent job', async () => {
      RecruiterJobService.prototype.updateJob.mockResolvedValue(null);
      
      await controller.updateRecruiterJob(mockReq, mockRes);
      
      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('should handle update errors', async () => {
      RecruiterJobService.prototype.updateJob.mockRejectedValue(new Error('Update failed'));
      
      await controller.updateRecruiterJob(mockReq, mockRes);
      
      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('deleteRecruiterJob', () => {
    beforeEach(() => {
      mockReq.params.id = 'job123';
    });

    it('should delete job successfully', async () => {
      RecruiterJobService.prototype.deleteJob.mockResolvedValue(true);

      await controller.deleteRecruiterJob(mockReq, mockRes);

      expect(RecruiterJobService.prototype.deleteJob)
        .toHaveBeenCalledWith('job123');
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Job deleted successfully"
      });
    });

    it('should return 404 for non-existent job', async () => {
      RecruiterJobService.prototype.deleteJob.mockResolvedValue(null);
      
      await controller.deleteRecruiterJob(mockReq, mockRes);
      
      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('should handle deletion errors', async () => {
      RecruiterJobService.prototype.deleteJob.mockRejectedValue(new Error('Delete failed'));
      
      await controller.deleteRecruiterJob(mockReq, mockRes);
      
      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });
});