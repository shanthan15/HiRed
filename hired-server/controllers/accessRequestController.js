// controllers/accessRequestController.js
import AccessRequestService from '../services/accessRequestService.js';

class AccessRequestController {
  constructor() {
    this.service = new AccessRequestService();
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

  deleteRequest = async (req, res) => {
    try {
      const result = await this.service.deleteAccessRequest(req.params.id, req.user.id);
      
      if (result.error) {
        return res.status(404).json({ message: result.error });
      }
      
      res.json({ message: 'Request revoked successfully' });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };
}

export default AccessRequestController;