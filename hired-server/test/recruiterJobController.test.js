import RecruiterJobController from '../controllers/recruiterJobController.js';
import RecruiterJobService from '../services/recruiterJobService.js';
import UniversityService from '../services/universityService.js';

jest.mock('../services/recruiterJobService.js');
jest.mock('../services/universityService.js');

describe('RecruiterJobController', () => {
  let controller;
  let mockReq, mockRes;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new RecruiterJobController();
    
    mockReq = {
      user: { id: 'recruiter123' },
      params: {},
      body: {}
    };
    
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
  });

  describe('getAllUniversities', () => {
    it('should return universities list', async () => {
      const mockUniversities = [{ id: 1, name: 'Test University' }];
      UniversityService.prototype.getAllUniversitiesForDropdown.mockResolvedValue(mockUniversities);

      await controller.getAllUniversities(mockReq, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith(mockUniversities);
    });

    it('should handle errors', async () => {
      UniversityService.prototype.getAllUniversitiesForDropdown.mockRejectedValue(new Error('DB Error'));
      
      await controller.getAllUniversities(mockReq, mockRes);
      
      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Failed to fetch universities' });
    });
  });

  describe('getAllJobs', () => {
    it('should return recruiter jobs', async () => {
      const mockJobs = [{ id: 1, title: 'Test Job' }];
      RecruiterJobService.prototype.getJobsByRecruiterId.mockResolvedValue(mockJobs);

      await controller.getAllJobs(mockReq, mockRes);

      expect(RecruiterJobService.prototype.getJobsByRecruiterId)
        .toHaveBeenCalledWith('recruiter123');
      expect(mockRes.json).toHaveBeenCalledWith(mockJobs);
    });

    it('should handle errors', async () => {
      RecruiterJobService.prototype.getJobsByRecruiterId.mockRejectedValue(new Error('DB Error'));
      
      await controller.getAllJobs(mockReq, mockRes);
      
      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getJobById', () => {
    it('should return job details', async () => {
      const mockJob = { id: 'job123', title: 'Test Job' };
      mockReq.params.id = 'job123';
      RecruiterJobService.prototype.getJobByIdAndRecruiterId.mockResolvedValue(mockJob);

      await controller.getJobById(mockReq, mockRes);

      expect(RecruiterJobService.prototype.getJobByIdAndRecruiterId)
        .toHaveBeenCalledWith('job123', 'recruiter123');
      expect(mockRes.json).toHaveBeenCalledWith(mockJob);
    });

    it('should return 404 if job not found', async () => {
      RecruiterJobService.prototype.getJobByIdAndRecruiterId.mockResolvedValue(null);
      
      await controller.getJobById(mockReq, mockRes);
      
      expect(mockRes.status).toHaveBeenCalledWith(404);
    });
  });

  describe('createJob', () => {
    it('should create new job successfully', async () => {
      const jobData = {
        title: 'New Job',
        description: 'Test Description',
        isUniversitySpecific: false
      };
      mockReq.body = jobData;
      
      const savedJob = { ...jobData, _id: 'newJob123' };
      RecruiterJobService.prototype.createJob.mockResolvedValue(savedJob);

      await controller.createJob(mockReq, mockRes);

      expect(RecruiterJobService.prototype.createJob).toHaveBeenCalledWith({
        ...jobData,
        recruiterId: 'recruiter123',
        selectedUniversities: []
      });
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Job created successfully",
        job: savedJob
      });
    });

    it('should handle university-specific jobs', async () => {
      const jobData = {
        title: 'University Job',
        isUniversitySpecific: true,
        selectedUniversities: ['uni123']
      };
      mockReq.body = jobData;
      
      await controller.createJob(mockReq, mockRes);

      expect(RecruiterJobService.prototype.createJob).toHaveBeenCalledWith(
        expect.objectContaining({
          isUniversitySpecific: true,
          selectedUniversities: ['uni123']
        })
      );
    });
  });

  describe('updateJob', () => {
    it('should update existing job', async () => {
      mockReq.params.id = 'job123';
      mockReq.body = { title: 'Updated Title' };
      
      RecruiterJobService.prototype.jobExistsForRecruiter.mockResolvedValue(true);
      RecruiterJobService.prototype.updateJob.mockResolvedValue({ ...mockReq.body });

      await controller.updateJob(mockReq, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Job updated successfully",
        job: expect.any(Object)
      });
    });

    it('should return 404 for non-existent job', async () => {
      RecruiterJobService.prototype.jobExistsForRecruiter.mockResolvedValue(false);
      
      await controller.updateJob(mockReq, mockRes);
      
      expect(mockRes.status).toHaveBeenCalledWith(404);
    });
  });

  describe('deleteJob', () => {
    it('should delete existing job', async () => {
      RecruiterJobService.prototype.jobExistsForRecruiter.mockResolvedValue(true);
      
      await controller.deleteJob(mockReq, mockRes);
      
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Job deleted successfully"
      });
    });

    it('should return 404 for non-existent job', async () => {
      RecruiterJobService.prototype.jobExistsForRecruiter.mockResolvedValue(false);
      
      await controller.deleteJob(mockReq, mockRes);
      
      expect(mockRes.status).toHaveBeenCalledWith(404);
    });
  });

  describe('updateApplicantStatus', () => {
    it('should update applicant status', async () => {
      mockReq.params.id = 'job123';
      mockReq.params.applicantId = 'applicant123';
      mockReq.body = { status: 1 };
      
      const mockApplicant = { status: 1 };
      RecruiterJobService.prototype.updateApplicantStatus.mockResolvedValue(mockApplicant);

      await controller.updateApplicantStatus(mockReq, mockRes);

      expect(RecruiterJobService.prototype.updateApplicantStatus).toHaveBeenCalledWith(
        'job123',
        'recruiter123',
        'applicant123',
        1
      );
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Applicant status updated",
        applicant: mockApplicant
      });
    });

    it('should handle update errors', async () => {
      RecruiterJobService.prototype.updateApplicantStatus.mockRejectedValue(new Error('Update failed'));
      
      await controller.updateApplicantStatus(mockReq, mockRes);
      
      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });
});