import RecruiterStudentController from '../controllers/RecruiterStudentController.js';
import RecruiterJobModel from '../models/RecruiterJob.js';
import StudentService from '../services/RecruiterStudentService.js';

jest.mock('../models/RecruiterJob.js');
jest.mock('../services/RecruiterStudentService.js');

describe('RecruiterStudentController', () => {
  let req, res;

  beforeEach(() => {
    jest.clearAllMocks();
    
    req = {
      user: { id: 'recruiter123' },
      params: {}
    };
    
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
  });

  describe('getJobApplicants', () => {
    it('should return 404 if job not found', async () => {
      req.params.jobId = 'job123';
      RecruiterJobModel.findOne.mockResolvedValue(null);

      await RecruiterStudentController.getJobApplicants(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Job not found or not authorized"
      });
    });

    it('should return empty array for no applicants', async () => {
      const mockJob = {
        applicants: [],
        recruiterId: 'recruiter123'
      };
      RecruiterJobModel.findOne.mockResolvedValue(mockJob);

      await RecruiterStudentController.getJobApplicants(req, res);

      expect(res.json).toHaveBeenCalledWith({ applicants: [] });
    });

    it('should return applicants with student details', async () => {
      const mockJob = {
        applicants: [{ studentId: 'student1' }, { studentId: 'student2' }],
        recruiterId: 'recruiter123'
      };
      const mockStudents = [
        { id: 'student1', name: 'John' },
        { id: 'student2', name: 'Jane' }
      ];
      
      RecruiterJobModel.findOne.mockResolvedValue(mockJob);
      StudentService.prototype.getStudentsByIds.mockResolvedValue(mockStudents);

      await RecruiterStudentController.getJobApplicants(req, res);

      expect(res.json).toHaveBeenCalledWith({ applicants: mockStudents });
    });

    it('should handle service errors', async () => {
      RecruiterJobModel.findOne.mockRejectedValue(new Error('DB Error'));
      
      await RecruiterStudentController.getJobApplicants(req, res);
      
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getApplicantDetails', () => {
    beforeEach(() => {
      req.params.jobId = 'job123';
      req.params.applicantId = 'student1';
    });

    it('should return applicant details', async () => {
      const mockJob = {
        recruiterId: 'recruiter123',
        applicants: [{ studentId: 'student1' }]
      };
      const mockStudent = { id: 'student1', name: 'John' };
      
      RecruiterJobModel.findOne.mockResolvedValue(mockJob);
      StudentService.prototype.getStudentById.mockResolvedValue(mockStudent);

      await RecruiterStudentController.getApplicantDetails(req, res);

      expect(res.json).toHaveBeenCalledWith({ applicant: mockStudent });
    });

    it('should handle invalid applicant ID', async () => {
      const mockJob = {
        recruiterId: 'recruiter123',
        applicants: [{ studentId: 'student1' }]
      };
      StudentService.prototype.getStudentById.mockResolvedValue(null);
      RecruiterJobModel.findOne.mockResolvedValue(mockJob);

      await RecruiterStudentController.getApplicantDetails(req, res);

      expect(res.json).toHaveBeenCalledWith({ applicant: null });
    });

    it('should handle database errors', async () => {
      RecruiterJobModel.findOne.mockRejectedValue(new Error('DB Error'));
      
      await RecruiterStudentController.getApplicantDetails(req, res);
      
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});