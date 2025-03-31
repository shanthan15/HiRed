import UniversityAccessRequestController from '../controllers/universityAccessRequestController.js';
import AccessRequestService from '../services/accessRequestService.js';

jest.mock('../services/accessRequestService.js');

describe('UniversityAccessRequestController', () => {
  let controller;
  let mockReq, mockRes;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new UniversityAccessRequestController();

    mockReq = {
      user: { id: 'university123' },
      params: {},
      body: {}
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
  });

  describe('getAllRequests', () => {
    it('should return requests for current university', async () => {
      const mockRequests = [{ _id: 1, university: 'university123' }];
      AccessRequestService.prototype.findAll.mockResolvedValue(mockRequests);

      await controller.getAllRequests(mockReq, mockRes);

      expect(AccessRequestService.prototype.findAll).toHaveBeenCalledWith({
        university: 'university123'
      });
      expect(mockRes.json).toHaveBeenCalledWith(mockRequests);
    });

    it('should handle service errors', async () => {
      AccessRequestService.prototype.findAll.mockRejectedValue(new Error('DB Error'));

      await controller.getAllRequests(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Error fetching requests",
        error: "DB Error"
      });
    });
  });

  describe('createRequest', () => {
    it('should create new access request', async () => {
      mockReq.body = { recruiterId: 'recruiter123' };
      const mockRequest = { _id: 'newRequest123' };
      AccessRequestService.prototype.create.mockResolvedValue(mockRequest);

      await controller.createRequest(mockReq, mockRes);

      expect(AccessRequestService.prototype.create).toHaveBeenCalledWith({
        university: 'university123',
        recruiter: 'recruiter123',
        status: 0
      });
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(mockRequest);
    });

    it('should handle validation errors', async () => {
      mockReq.body = {};
      AccessRequestService.prototype.create.mockRejectedValue(new Error('Validation failed'));

      await controller.createRequest(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
    });
  });

  describe('approveRequest', () => {
    beforeEach(() => {
      mockReq.params.id = 'request123';
    });

    it('should approve valid request', async () => {
      const mockRequest = {
        _id: 'request123',
        university: 'university123',
        status: 1
      };
      AccessRequestService.prototype.findById.mockResolvedValue(mockRequest);
      AccessRequestService.prototype.updateStatus.mockResolvedValue(mockRequest);

      await controller.approveRequest(mockReq, mockRes);

      expect(AccessRequestService.prototype.updateStatus)
        .toHaveBeenCalledWith('request123', 1);
      expect(mockRes.json).toHaveBeenCalledWith(mockRequest);
    });

    it('should handle unauthorized approval', async () => {
      const mockRequest = { _id: 'request123', university: 'otherUniversity' };
      AccessRequestService.prototype.findById.mockResolvedValue(mockRequest);

      await controller.approveRequest(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(403);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Unauthorized: This request doesn't belong to your university"
      });
    });

    it('should handle non-existent request', async () => {
      AccessRequestService.prototype.findById.mockResolvedValue(null);

      await controller.approveRequest(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Request not found'
      });
    });
  });

  describe('revokeRequest', () => {
    beforeEach(() => {
      mockReq.params.id = 'request123';
    });

    it('should revoke valid request', async () => {
      const mockRequest = {
        _id: 'request123',
        university: 'university123',
        status: 0
      };
      AccessRequestService.prototype.findById.mockResolvedValue(mockRequest);
      AccessRequestService.prototype.updateStatus.mockResolvedValue(mockRequest);

      await controller.revokeRequest(mockReq, mockRes);

      expect(AccessRequestService.prototype.updateStatus)
        .toHaveBeenCalledWith('request123', 0);
      expect(mockRes.json).toHaveBeenCalledWith(mockRequest);
    });

    it('should handle unauthorized revocation', async () => {
      const mockRequest = { _id: 'request123', university: 'otherUniversity' };
      AccessRequestService.prototype.findById.mockResolvedValue(mockRequest);

      await controller.revokeRequest(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(403);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Unauthorized: This request doesn't belong to your university"
      });
    });

    it('should return 404 if request does not exist', async () => {
      AccessRequestService.prototype.findById.mockResolvedValue(null);

      await controller.revokeRequest(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Request not found'
      });
    });
  });

  describe('deleteRequest', () => {
    beforeEach(() => {
      mockReq.params.id = 'request123';
    });

    it('should delete valid request', async () => {
      const mockRequest = { _id: 'request123', university: 'university123' };
      AccessRequestService.prototype.findById.mockResolvedValue(mockRequest);

      await controller.deleteRequest(mockReq, mockRes);

      expect(AccessRequestService.prototype.delete).toHaveBeenCalledWith('request123');
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Request deleted successfully"
      });
    });

    it('should handle unauthorized deletion', async () => {
      const mockRequest = { _id: 'request123', university: 'otherUniversity' };
      AccessRequestService.prototype.findById.mockResolvedValue(mockRequest);

      await controller.deleteRequest(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(403);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Unauthorized: This request doesn't belong to your university"
      });
    });

    it('should return 404 if request does not exist', async () => {
      AccessRequestService.prototype.findById.mockResolvedValue(null);

      await controller.deleteRequest(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Request not found'
      });
    });

    it('should handle delete errors', async () => {
      const mockRequest = { university: 'university123' };
      AccessRequestService.prototype.findById.mockResolvedValue(mockRequest);
      AccessRequestService.prototype.delete.mockRejectedValue(new Error('Delete failed'));

      await controller.deleteRequest(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Error deleting request',
        error: 'Delete failed'
      });
    });
  });
});
