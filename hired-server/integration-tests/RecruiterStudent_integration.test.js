import RecruiterStudentController from '../controllers/RecruiterStudentController.js';
import RecruiterJobModel from '../models/RecruiterJob.js';
import StudentModel from '../models/Students.js';

jest.mock('../models/RecruiterJob.js');
jest.mock('../models/Students.js');

describe('RecruiterStudentController Integration Tests', () => {
  const mockUser = { id: 'recruiter123' };
  const mockJobId = 'job123';
  const mockStudentId = 'student123';
  const mockApplicants = [{ studentId: mockStudentId }];
  
  const mockStudent = {
    _id: mockStudentId,
    name: 'John Doe',
    university: { name: 'Test University' },
    toObject: () => ({
      _id: mockStudentId,
      name: 'John Doe',
      university: 'Test University'
    })
  };

  const createMockRes = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getJobApplicants', () => {
    it('should return 404 if job not found', async () => {
      const req = { params: { jobId: mockJobId }, user: mockUser };
      const res = createMockRes();

      RecruiterJobModel.findOne.mockResolvedValue(null);

      await RecruiterStudentController.getJobApplicants(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should return empty array for no applicants', async () => {
      const req = { params: { jobId: mockJobId }, user: mockUser };
      const res = createMockRes();

      RecruiterJobModel.findOne.mockResolvedValue({ applicants: [] });

      await RecruiterStudentController.getJobApplicants(req, res);
      expect(res.json).toHaveBeenCalledWith({ applicants: [] });
    });

    it('should return applicants with university info', async () => {
      const req = { params: { jobId: mockJobId }, user: mockUser };
      const res = createMockRes();

      // Mock job with applicants
      RecruiterJobModel.findOne.mockResolvedValue({ applicants: mockApplicants });
      
      // Mock student service response
      StudentModel.find.mockReturnValue({
        select: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue([mockStudent])
        })
      });

      await RecruiterStudentController.getJobApplicants(req, res);
      expect(res.json).toHaveBeenCalledWith({
        applicants: [{
          _id: mockStudentId,
          name: 'John Doe',
          university: 'Test University'
        }]
      });
    });
  });

  describe('getApplicantDetails', () => {
    it('should return 404 if applicant not found', async () => {
      const req = { 
        params: { jobId: mockJobId, applicantId: mockStudentId }, 
        user: mockUser 
      };
      const res = createMockRes();

      RecruiterJobModel.findOne.mockResolvedValue(null);

      await RecruiterStudentController.getApplicantDetails(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should return applicant details', async () => {
      const req = { 
        params: { jobId: mockJobId, applicantId: mockStudentId }, 
        user: mockUser 
      };
      const res = createMockRes();

      // Mock job with applicant
      RecruiterJobModel.findOne.mockResolvedValue({ _id: mockJobId });
      
      // Mock student service response
      StudentModel.findById.mockReturnValue({
        select: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(mockStudent)
        })
      });

      await RecruiterStudentController.getApplicantDetails(req, res);
      expect(res.json).toHaveBeenCalledWith({
        applicant: {
          _id: mockStudentId,
          name: 'John Doe',
          university: 'Test University'
        }
      });
    });
  });
});