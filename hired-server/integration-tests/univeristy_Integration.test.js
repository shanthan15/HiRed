import UniversityController from '../controllers/UniversityController.js';
import UniversityModel from '../models/University.js';

jest.mock('../models/University.js');

describe('UniversityController Integration Tests', () => {
  const mockUniversities = [
    { _id: '1', name: 'University A' },
    { _id: '2', name: 'University B' }
  ];

  const createMockRes = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllUniversities', () => {
    it('should return formatted universities', async () => {
      const req = {};
      const res = createMockRes();

      UniversityModel.find.mockResolvedValue(mockUniversities);

      await UniversityController.getAllUniversities(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith([
        { id: '1', name: 'University A' },
        { id: '2', name: 'University B' }
      ]);
    });

    it('should return empty array when no universities exist', async () => {
      const req = {};
      const res = createMockRes();

      UniversityModel.find.mockResolvedValue([]);

      await UniversityController.getAllUniversities(req, res);

      expect(res.json).toHaveBeenCalledWith([]);
    });

    it('should handle database errors', async () => {
      const req = {};
      const res = createMockRes();

      UniversityModel.find.mockRejectedValue(new Error('DB Connection Failed'));

      await UniversityController.getAllUniversities(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Failed to fetch universities'
      });
    });
  });
});