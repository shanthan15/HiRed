import RecruiterAuthController from '../controllers/recruiterAuthController.js';
import RecruiterAuthService from '../services/recruiterAuthService.js';

jest.mock('../services/recruiterAuthService.js');

describe('RecruiterAuthController', () => {
  let controller;
  let mockService;
  let req, res;

  beforeEach(() => {
    mockService = new RecruiterAuthService();
    controller = new RecruiterAuthController();
    controller.authService = mockService;

    req = {
      body: {},
      params: {},
      query: {}
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('signup', () => {
    it('should return 400 if recruiter already exists', async () => {
      req.body = { email: 'exists@test.com' };
      mockService.findRecruiterByEmail.mockResolvedValue(true);

      await controller.signup(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Recruiter already exists' });
    });

    it('should create new recruiter successfully', async () => {
      const mockResult = { token: 'jwt.token', recruiter: { id: '1' } };
      mockService.findRecruiterByEmail.mockResolvedValue(null);
      mockService.createRecruiter.mockResolvedValue(mockResult);

      req.body = { name: 'Test', email: 'new@test.com', password: 'pass', company: 'Co' };
      await controller.signup(req, res);

      expect(mockService.createRecruiter).toHaveBeenCalledWith({
        name: 'Test',
        email: 'new@test.com',
        password: 'pass',
        company: 'Co'
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(mockResult);
    });

    it('should handle signup errors', async () => {
      mockService.findRecruiterByEmail.mockRejectedValue(new Error('DB Error'));
      await controller.signup(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('login', () => {
    it('should return 400 for invalid credentials', async () => {
      mockService.authenticateRecruiter.mockResolvedValue({ 
        success: false, 
        message: 'Invalid credentials' 
      });

      req.body = { email: 'test@test.com', password: 'wrong' };
      await controller.login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Invalid credentials' });
    });

    it('should return token for valid credentials', async () => {
      const mockResult = { 
        success: true, 
        token: 'jwt.token', 
        recruiter: { id: '1' } 
      };
      mockService.authenticateRecruiter.mockResolvedValue(mockResult);

      req.body = { email: 'test@test.com', password: 'correct' };
      await controller.login(req, res);

      expect(res.json).toHaveBeenCalledWith({
        token: 'jwt.token',
        recruiter: { id: '1' }
      });
    });
  });

  describe('getRecruiter', () => {
    it('should return 404 if recruiter not found', async () => {
      mockService.findRecruiterById.mockResolvedValue(null);
      req.params.id = 'invalid_id';
      
      await controller.getRecruiter(req, res);
      
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Recruiter not found' });
    });

    it('should return recruiter data when found', async () => {
      const mockRecruiter = { id: '1', name: 'Test' };
      mockService.findRecruiterById.mockResolvedValue(mockRecruiter);
      req.params.id = 'valid_id';
      
      await controller.getRecruiter(req, res);
      
      expect(res.json).toHaveBeenCalledWith({ recruiter: mockRecruiter });
    });
  });

  describe('getAllRecruiters', () => {
    it('should use default pagination values', async () => {
      await controller.getAllRecruiters(req, res);
      
      expect(mockService.findAllRecruiters).toHaveBeenCalledWith(1, 10);
    });

    it('should pass custom pagination values', async () => {
      req.query.page = '2';
      req.query.limit = '20';
      
      await controller.getAllRecruiters(req, res);
      
      expect(mockService.findAllRecruiters).toHaveBeenCalledWith(2, 20);
    });
  });

  describe('updateRecruiter', () => {
    it('should prevent email updates', async () => {
      req.params.id = '1';
      req.body = { name: 'New Name', email: 'new@test.com' };
      
      await controller.updateRecruiter(req, res);
      
      expect(mockService.updateRecruiter).toHaveBeenCalledWith(
        '1',
        { name: 'New Name' } // email should be removed
      );
    });

    it('should return updated recruiter data', async () => {
      const mockRecruiter = { id: '1', name: 'Updated' };
      mockService.updateRecruiter.mockResolvedValue(mockRecruiter);
      req.params.id = '1';
      req.body = { name: 'Updated' };
      
      await controller.updateRecruiter(req, res);
      
      expect(res.json).toHaveBeenCalledWith({ recruiter: mockRecruiter });
    });

    it('should handle not found error', async () => {
      mockService.updateRecruiter.mockResolvedValue(null);
      req.params.id = 'invalid_id';
      
      await controller.updateRecruiter(req, res);
      
      expect(res.status).toHaveBeenCalledWith(404);
    });
  });
});