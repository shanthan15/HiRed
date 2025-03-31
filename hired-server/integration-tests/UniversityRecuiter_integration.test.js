import UniversityRecruiterController from '../controllers/universityRecruiterController.js';
import Recruiter from '../models/Recruiter.js';

jest.mock('../models/Recruiter.js');

describe('UniversityRecruiterController Integration Tests', () => {
  let controller;
  const mockRecruiter = {
    _id: 'rec123',
    name: 'John Doe',
    company: 'Tech Corp',
    email: 'john@tech.com',
    password: 'hashed123'
  };

  const createMockRes = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  });

  beforeEach(() => {
    controller = new UniversityRecruiterController();
    jest.clearAllMocks();
  });

  describe('getRecruiterInfo', () => {
    it('should return public recruiter data', async () => {
      const req = { params: { id: 'rec123' } };
      const res = createMockRes();

      Recruiter.findById.mockImplementation(() => ({
        select: jest.fn().mockResolvedValue(mockRecruiter)
      }));

      await controller.getRecruiterInfo(req, res);

      expect(res.json).toHaveBeenCalledWith({
        recruiter: {
          _id: 'rec123',
          name: 'John Doe',
          company: 'Tech Corp'
        }
      });
    });

    it('should handle invalid ID format', async () => {
      const req = { params: { id: 123 } };
      const res = createMockRes();

      await controller.getRecruiterInfo(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe('getAllRecruiters', () => {
    it('should return paginated recruiter list', async () => {
      const req = { query: { page: '2', limit: '5' } };
      const res = createMockRes();

      // Mock the mongoose query chain
      Recruiter.find.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue([mockRecruiter])
      });
      
      Recruiter.countDocuments.mockResolvedValue(15);

      await controller.getAllRecruiters(req, res);

      expect(res.json).toHaveBeenCalledWith({
        recruiters: [{
          _id: 'rec123',
          name: 'John Doe',
          company: 'Tech Corp'
        }],
        pagination: {
          total: 15,
          page: 2,
          pages: 3
        }
      });
    });

    it('should use default pagination values', async () => {
      const req = { query: {} };
      const res = createMockRes();

      await controller.getAllRecruiters(req, res);
      
      expect(Recruiter.find().skip).toHaveBeenCalledWith(0);
      expect(Recruiter.find().limit).toHaveBeenCalledWith(10);
    });
  });
});