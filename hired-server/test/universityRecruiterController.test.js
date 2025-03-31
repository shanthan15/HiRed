import UniversityRecruiterController from '../controllers/universityRecruiterController.js';
import RecruiterAuthService from '../services/recruiterAuthService.js';

jest.mock('../services/recruiterAuthService.js');

describe('UniversityRecruiterController', () => {
  let controller;
  let mockReq, mockRes;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new UniversityRecruiterController();
    
    mockReq = {
      user: { id: 'university123' },
      params: {},
      query: {}
    };
    
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
  });

  describe('getRecruiterInfo', () => {
    it('should return sanitized recruiter info', async () => {
      const mockRecruiter = {
        _id: 'recruiter123',
        name: 'John Doe',
        company: 'Tech Corp',
        email: 'secret@example.com',
        password: 'hashedPassword'
      };
      mockReq.params.id = 'recruiter123';
      RecruiterAuthService.prototype.findRecruiterById.mockResolvedValue(mockRecruiter);

      await controller.getRecruiterInfo(mockReq, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith({
        recruiter: {
          _id: 'recruiter123',
          name: 'John Doe',
          company: 'Tech Corp'
        }
      });
    });

    it('should return 400 for invalid recruiter ID', async () => {
      mockReq.params.id = 123; // Invalid ID type
      
      await controller.getRecruiterInfo(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Invalid recruiter ID format',
        receivedId: 123
      });
    });

    it('should return 404 for non-existent recruiter', async () => {
      mockReq.params.id = 'invalid123';
      RecruiterAuthService.prototype.findRecruiterById.mockResolvedValue(null);
      
      await controller.getRecruiterInfo(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Recruiter not found'
      });
    });

    it('should handle service errors', async () => {
      mockReq.params.id = 'recruiter123';
      RecruiterAuthService.prototype.findRecruiterById.mockRejectedValue(new Error('DB Error'));
      
      await controller.getRecruiterInfo(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Server error retrieving recruiter information',
        error: 'DB Error'
      });
    });
  });

  describe('getAllRecruiters', () => {
    it('should return paginated recruiter list', async () => {
      const mockData = {
        recruiters: [
          { _id: 'rec1', name: 'Alice', company: 'Company A', email: 'alice@a.com' },
          { _id: 'rec2', name: 'Bob', company: 'Company B', email: 'bob@b.com' }
        ],
        pagination: { page: 1, limit: 10, total: 2 }
      };
      RecruiterAuthService.prototype.findAllRecruiters.mockResolvedValue(mockData);
      mockReq.query.page = '1';
      mockReq.query.limit = '10';

      await controller.getAllRecruiters(mockReq, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith({
        recruiters: [
          { _id: 'rec1', name: 'Alice', company: 'Company A' },
          { _id: 'rec2', name: 'Bob', company: 'Company B' }
        ],
        pagination: mockData.pagination
      });
    });

    it('should use default pagination values', async () => {
      await controller.getAllRecruiters(mockReq, mockRes);

      expect(RecruiterAuthService.prototype.findAllRecruiters)
        .toHaveBeenCalledWith(1, 10);
    });

    it('should handle service errors', async () => {
      RecruiterAuthService.prototype.findAllRecruiters.mockRejectedValue(new Error('DB Error'));
      
      await controller.getAllRecruiters(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'DB Error'
      });
    });
  });
});