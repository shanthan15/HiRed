import AccessRequestController from '../controllers/accessRequestController.js';
import AccessRequestService from '../services/accessRequestService.js';
import AccessRequest from '../models/AccessRequest.js';

jest.mock('../models/AccessRequest.js');

describe('AccessRequestController Integration Tests', () => {
  let controller;
  const mockUser = { id: '123' };
  const mockUniversityId = '456';
  const mockRequestId = '789';

  beforeEach(() => {
    controller = new AccessRequestController();
    jest.clearAllMocks();
  });

  describe('getAllRequests', () => {
    it('should return all access requests for recruiter', async () => {
      const mockRequests = [{ 
        _id: mockRequestId, 
        recruiter: mockUser.id, 
        university: { name: 'Test University' } 
      }];
      
      const mockReq = { user: mockUser };
      const mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      // Mock database layer
      AccessRequest.find.mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockRequests)
      });

      await controller.getAllRequests(mockReq, mockRes);

      // Verify service -> model interaction
      expect(AccessRequest.find).toHaveBeenCalledWith({
        recruiter: mockUser.id
      });
      expect(mockRes.json).toHaveBeenCalledWith(mockRequests);
    });
  });

  describe('createRequest', () => {
    it('should create new access request successfully', async () => {
      const mockReq = {
        user: mockUser,
        body: { universityId: mockUniversityId }
      };
      const mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      // Mock database interactions
      AccessRequest.findOne.mockResolvedValue(null);
      const mockSave = jest.fn().mockImplementation(function() {
        this._id = mockRequestId;
        this.status = 0;
        return Promise.resolve(this);
      });
      AccessRequest.mockImplementation(() => ({
        save: mockSave
      }));

      await controller.createRequest(mockReq, mockRes);

      // Verify service logic
      expect(AccessRequest.findOne).toHaveBeenCalledWith({
        recruiter: mockUser.id,
        university: mockUniversityId
      });
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
        _id: mockRequestId,
        status: 0
      }));
    });

    it('should prevent duplicate requests', async () => {
      const mockReq = {
        user: mockUser,
        body: { universityId: mockUniversityId }
      };
      const mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      // Mock existing request
      AccessRequest.findOne.mockResolvedValue({
        _id: mockRequestId,
        recruiter: mockUser.id,
        university: mockUniversityId
      });

      await controller.createRequest(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Request already exists'
      });
    });
  });

  describe('approveRequest', () => {
    it('should update request status to approved', async () => {
      const mockReq = {
        params: { id: mockRequestId },
        user: mockUser
      };
      const mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      // Mock database response
      const updatedRequest = {
        _id: mockRequestId,
        status: 1,
        university: { name: 'Test University' }
      };
      
      AccessRequest.findOneAndUpdate.mockReturnValue({
        populate: jest.fn().mockResolvedValue(updatedRequest)
      });

      await controller.approveRequest(mockReq, mockRes);

      expect(AccessRequest.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: mockRequestId, recruiter: mockUser.id },
        { status: 1 },
        { new: true }
      );
      expect(mockRes.json).toHaveBeenCalledWith(updatedRequest);
    });
  });
});