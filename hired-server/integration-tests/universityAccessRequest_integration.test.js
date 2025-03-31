import UniversityAccessRequestController from '../controllers/universityAccessRequestController.js';
import AccessRequest from '../models/AccessRequest.js';

jest.mock('../models/AccessRequest.js');

describe('UniversityAccessRequestController Integration Tests', () => {
  let controller;
  const mockUniversityId = 'uni123';
  const mockRequestId = 'req123';
  const mockRequest = {
    _id: mockRequestId,
    university: mockUniversityId,
    status: 0,
    toObject: () => ({
      _id: mockRequestId,
      university: mockUniversityId,
      status: 0
    })
  };

  const createMockRes = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  });

  beforeEach(() => {
    controller = new UniversityAccessRequestController();
    jest.clearAllMocks();
  });
  describe('approveRequest', () => {
    it('should approve valid request', async () => {
      const req = {
        params: { id: mockRequestId },
        user: { id: mockUniversityId }
      };
      const res = createMockRes();

      AccessRequest.findById.mockResolvedValue(mockRequest);
      AccessRequest.findByIdAndUpdate.mockResolvedValue({
        ...mockRequest,
        status: 1
      });

      await controller.approveRequest(req, res);
      
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        status: 1
      }));
    });

    it('should block unauthorized approval', async () => {
      const req = {
        params: { id: mockRequestId },
        user: { id: 'otherUni' }
      };
      const res = createMockRes();

      AccessRequest.findById.mockResolvedValue(mockRequest);

      await controller.approveRequest(req, res);
      
      expect(res.status).toHaveBeenCalledWith(403);
    });
  });

  describe('revokeRequest', () => {
    it('should revoke access successfully', async () => {
      const req = {
        params: { id: mockRequestId },
        user: { id: mockUniversityId }
      };
      const res = createMockRes();

      AccessRequest.findById.mockResolvedValue(mockRequest);
      AccessRequest.findByIdAndUpdate.mockResolvedValue({
        ...mockRequest,
        status: 0
      });

      await controller.revokeRequest(req, res);
      
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        status: 0
      }));
    });
  });

  describe('deleteRequest', () => {
    it('should delete authorized request', async () => {
      const req = {
        params: { id: mockRequestId },
        user: { id: mockUniversityId }
      };
      const res = createMockRes();

      AccessRequest.findById.mockResolvedValue(mockRequest);
      AccessRequest.findByIdAndDelete.mockResolvedValue(true);

      await controller.deleteRequest(req, res);
      
      expect(res.json).toHaveBeenCalledWith({
        message: "Request deleted successfully"
      });
    });
  });
});