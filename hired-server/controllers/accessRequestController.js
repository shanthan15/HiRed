import AccessRequestService from '../services/accessRequestService.js';

class AccessRequestController {
  constructor(service = new AccessRequestService()) {
    this.service = service;
  }

  getAllRequests = async (req, res) => {
    try {
      const requests = await this.service.getRequestsByRecruiterId(req.user.id);
      res.json(requests);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };

  createRequest = async (req, res) => {
    try {
      const { universityId } = req.body;
      const recruiterId = req.user.id;
      
      const result = await this.service.createAccessRequest(recruiterId, universityId);
      
      if (result.error) {
        return res.status(400).json({ message: result.error });
      }
      
      res.status(201).json(result.data);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  };

  _handleRequestStatus = (status) => async (req, res) => {
    try {
      const requestId = req.params.id;
      const recruiterId = req.user.id;
      
      const result = await this.service.updateAccessRequestStatus(
        requestId, 
        recruiterId, 
        status
      );
      
      if (result.error) {
        return res.status(404).json({ message: result.error });
      }
      
      res.json(result.data);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };

  approveRequest = this._handleRequestStatus(1);
  revokeRequest = this._handleRequestStatus(0);

  deleteRequest = async (req, res) => {
    try {
      const result = await this.service.deleteAccessRequest(req.params.id, req.user.id);
      
      if (result.error) {
        return res.status(404).json({ message: result.error });
      }
      
      res.json({ message: 'Request rejected successfully' });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };
}

export default AccessRequestController;