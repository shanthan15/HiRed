import RecruiterJobController from '../controllers/recruiterJobController.js';
import RecruiterJobModel from '../models/RecruiterJob.js';
import UniversityModel from '../models/University.js';

jest.mock('../models/RecruiterJob.js');
jest.mock('../models/University.js');

describe('RecruiterJobController Integration Tests', () => {
  let controller;
  const mockUser = { id: 'recruiter123' };
  const mockUniversity = { _id: 'uni123', name: 'Test University' };
  const mockJob = {
    _id: 'job123',
    title: 'Test Job',
    recruiterId: mockUser.id,
    selectedUniversities: [mockUniversity._id],
    applicants: []
  };

  const createMockRes = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  });

  beforeEach(() => {
    controller = new RecruiterJobController();
    jest.clearAllMocks();
  });

  describe('University Operations', () => {
    it('should fetch all universities for dropdown', async () => {
      const req = {};
      const res = createMockRes();

      UniversityModel.find.mockResolvedValue([mockUniversity]);

      await controller.getAllUniversities(req, res);

      expect(res.json).toHaveBeenCalledWith([{
        id: mockUniversity._id,
        name: mockUniversity.name
      }]);
    });
  });

  describe('Job Operations', () => {
    it('should get all jobs for recruiter', async () => {
      const req = { user: mockUser };
      const res = createMockRes();

      RecruiterJobModel.find.mockReturnValue({
        populate: jest.fn().mockResolvedValue([mockJob])
      });

      await controller.getAllJobs(req, res);

      expect(RecruiterJobModel.find).toHaveBeenCalledWith({
        recruiterId: mockUser.id
      });
      expect(res.json).toHaveBeenCalledWith([mockJob]);
    });


    it('should create new job with university restrictions', async () => {
      const req = {
        user: mockUser,
        body: {
          title: 'New Job',
          isUniversitySpecific: true,
          selectedUniversities: [mockUniversity._id]
        }
      };
      const res = createMockRes();

      RecruiterJobModel.mockImplementation(() => ({
        save: jest.fn().mockResolvedValue({
          _id: 'newJob123',
          ...req.body,
          recruiterId: mockUser.id
        })
      }));

      await controller.createJob(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        message: "Job created successfully"
      }));
    });

  });

  describe('Security Checks', () => {
    it('should prevent unauthorized job updates', async () => {
      const req = {
        params: { id: 'invalidJob' },
        user: { id: 'otherRecruiter' },
        body: { title: 'Hacked Job' }
      };
      const res = createMockRes();

      RecruiterJobModel.findOne.mockResolvedValue(null);

      await controller.updateJob(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Job not found or unauthorized"
      });
    });

    it('should validate job ownership before deletion', async () => {
      const req = {
        params: { id: 'invalidJob' },
        user: { id: 'otherRecruiter' }
      };
      const res = createMockRes();

      RecruiterJobModel.findOne.mockResolvedValue(null);

      await controller.deleteJob(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Job not found or unauthorized"
      });
    });
  });
});