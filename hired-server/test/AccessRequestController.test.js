// test/AccessRequestController.test.js
import AccessRequestController from '../controllers/accessRequestController.js';

describe('AccessRequestController', () => {
  let controller;
  let mockService;
  let req, res;

  beforeEach(() => {
    controller = new AccessRequestController();
    // Override the service with a mock object
    mockService = {
      getRequestsByRecruiterId: jest.fn(),
      createAccessRequest: jest.fn(),
      updateAccessRequestStatus: jest.fn(),
      deleteAccessRequest: jest.fn()
    };
    controller.service = mockService;

    req = {
      user: { id: 'recruiter1' },
      body: {},
      params: {}
    };
    res = {
      status: jest.fn(() => res),
      json: jest.fn()
    };
  });

  describe('getAllRequests', () => {
    it('should return all requests', async () => {
      const fakeRequests = [{ id: 1 }, { id: 2 }];
      mockService.getRequestsByRecruiterId.mockResolvedValue(fakeRequests);

      await controller.getAllRequests(req, res);

      expect(mockService.getRequestsByRecruiterId).toHaveBeenCalledWith('recruiter1');
      expect(res.json).toHaveBeenCalledWith(fakeRequests);
    });

    it('should return 500 on error', async () => {
      const error = new Error('Test error');
      mockService.getRequestsByRecruiterId.mockRejectedValue(error);

      await controller.getAllRequests(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: error.message });
    });
  });

  describe('createRequest', () => {
    it('should create a new request successfully', async () => {
      req.body.universityId = 'uni1';
      const fakeResult = { data: { id: 'req1' } };
      mockService.createAccessRequest.mockResolvedValue(fakeResult);

      await controller.createRequest(req, res);

      expect(mockService.createAccessRequest).toHaveBeenCalledWith('recruiter1', 'uni1');
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(fakeResult.data);
    });

    it('should return 400 if createAccessRequest returns an error result', async () => {
      req.body.universityId = 'uni1';
      const fakeResult = { error: 'Some error' };
      mockService.createAccessRequest.mockResolvedValue(fakeResult);

      await controller.createRequest(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: fakeResult.error });
    });

    it('should return 400 if createRequest throws an error', async () => {
      req.body.universityId = 'uni1';
      const error = new Error('Thrown error');
      mockService.createAccessRequest.mockRejectedValue(error);

      await controller.createRequest(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: error.message });
    });
  });

  describe('approveRequest', () => {
    it('should approve a request successfully', async () => {
      req.params.id = 'req1';
      const fakeResult = { data: { id: 'req1', status: 1 } };
      mockService.updateAccessRequestStatus.mockResolvedValue(fakeResult);

      await controller.approveRequest(req, res);

      expect(mockService.updateAccessRequestStatus).toHaveBeenCalledWith('req1', 'recruiter1', 1);
      expect(res.json).toHaveBeenCalledWith(fakeResult.data);
    });

    it('should return 404 if approveRequest returns an error result', async () => {
      req.params.id = 'req1';
      const fakeResult = { error: 'Not found' };
      mockService.updateAccessRequestStatus.mockResolvedValue(fakeResult);

      await controller.approveRequest(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: fakeResult.error });
    });

    it('should return 500 if approveRequest throws an error', async () => {
      req.params.id = 'req1';
      const error = new Error('Thrown error');
      mockService.updateAccessRequestStatus.mockRejectedValue(error);

      await controller.approveRequest(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: error.message });
    });
  });

  describe('revokeRequest', () => {
    it('should revoke a request successfully', async () => {
      req.params.id = 'req1';
      const fakeResult = { data: { id: 'req1', status: 0 } };
      mockService.updateAccessRequestStatus.mockResolvedValue(fakeResult);

      await controller.revokeRequest(req, res);

      expect(mockService.updateAccessRequestStatus).toHaveBeenCalledWith('req1', 'recruiter1', 0);
      expect(res.json).toHaveBeenCalledWith(fakeResult.data);
    });

    it('should return 404 if revokeRequest returns an error result', async () => {
      req.params.id = 'req1';
      const fakeResult = { error: 'Not found' };
      mockService.updateAccessRequestStatus.mockResolvedValue(fakeResult);

      await controller.revokeRequest(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: fakeResult.error });
    });

    it('should return 500 if revokeRequest throws an error', async () => {
      req.params.id = 'req1';
      const error = new Error('Thrown error');
      mockService.updateAccessRequestStatus.mockRejectedValue(error);

      await controller.revokeRequest(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: error.message });
    });
  });

  describe('deleteRequest', () => {
    it('should delete a request successfully', async () => {
      req.params.id = 'req1';
      // Assume a successful deletion returns a result without an error field
      const fakeResult = {};
      mockService.deleteAccessRequest.mockResolvedValue(fakeResult);

      await controller.deleteRequest(req, res);

      expect(mockService.deleteAccessRequest).toHaveBeenCalledWith('req1', 'recruiter1');
      expect(res.json).toHaveBeenCalledWith({ message: 'Request rejected successfully' });
    });

    it('should return 404 if deleteRequest returns an error result', async () => {
      req.params.id = 'req1';
      const fakeResult = { error: 'Not found' };
      mockService.deleteAccessRequest.mockResolvedValue(fakeResult);

      await controller.deleteRequest(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: fakeResult.error });
    });

    it('should return 500 if deleteRequest throws an error', async () => {
      req.params.id = 'req1';
      const error = new Error('Thrown error');
      mockService.deleteAccessRequest.mockRejectedValue(error);

      await controller.deleteRequest(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: error.message });
    });
  });
});
