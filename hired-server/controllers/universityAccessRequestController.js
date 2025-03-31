import AccessRequestService from "../services/accessRequestService.js";

/**
 * @class UniversityAccessRequestController
 * @description Handles access request operations from the university's perspective.
 */
class UniversityAccessRequestController {
  constructor() {
    /**
     * @property {AccessRequestService} accessRequestService - Service layer for access request logic
     */
    this.accessRequestService = new AccessRequestService();
  }

  /**
   * @function getAllRequests
   * @description Fetch all access requests received by the university.
   * @route GET /api/university/access-requests
   * @param {Object} req - Express request object (expects `req.user.id` as university ID)
   * @param {Object} res - Express response object
   */
  getAllRequests = async (req, res) => {
    try {
      // For university routes, we use the university ID from the token
      // to filter access requests
      const universityId = req.user.id;
      const requests = await this.accessRequestService.findAll({ university: universityId });
            
      res.json(requests);
    } catch (err) {
      console.error("Error in getAllRequests for university:", err);
      res.status(500).json({ message: "Error fetching requests", error: err.message });
    }
  };

  /**
   * @function createRequest
   * @description [Optional] Creates a new access request from the university to a recruiter.
   * @route POST /api/university/access-requests
   * @param {Object} req - Express request object (expects `recruiterId` in body and `req.user.id`)
   * @param {Object} res - Express response object
   */
  createRequest = async (req, res) => {
    try {
      const universityId = req.user.id;
      const { recruiterId } = req.body;
      
      const requestData = {
        university: universityId,
        recruiter: recruiterId,
        status: 0 // Initial status is pending
      };
      
      const newRequest = await this.accessRequestService.create(requestData);
      res.status(201).json(newRequest);
    } catch (err) {
      console.error("Error creating request:", err);
      res.status(400).json({ message: "Error creating request", error: err.message });
    }
  };

  /**
   * @function approveRequest
   * @description Approves an access request (sets status to 1).
   * @route PUT /api/university/access-requests/:id/approve
   * @param {Object} req - Express request object (expects `req.user.id` and `req.params.id`)
   * @param {Object} res - Express response object
   */
  approveRequest = async (req, res) => {
    try {
      const universityId = req.user.id;
      const requestId = req.params.id;
      
      const request = await this.accessRequestService.findById(requestId);
      
      if (!request) {
        return res.status(404).json({ message: "Request not found" });
      }
      
      const requestUniversityId = request.university.toString ? 
                                 request.university.toString() : request.university;
      
      if (requestUniversityId !== universityId) {
        return res.status(403).json({ 
          message: "Unauthorized: This request doesn't belong to your university" 
        });
      }
      
      const updatedRequest = await this.accessRequestService.updateStatus(requestId, 1);
      res.json(updatedRequest);
    } catch (err) {
      console.error("Error approving request:", err);
      res.status(500).json({ message: "Error approving request", error: err.message });
    }
  };

  revokeRequest = async (req, res) => {
    try {
      const universityId = req.user.id;
      const requestId = req.params.id;
      
      // First check if this request belongs to this university
      const request = await this.accessRequestService.findById(requestId);
      
      if (!request) {
        return res.status(404).json({ message: "Request not found" });
      }
      
      // Convert ObjectId to string for comparison if needed
      const requestUniversityId = request.university.toString ? 
                                 request.university.toString() : request.university;
      
      if (requestUniversityId !== universityId) {
        return res.status(403).json({ 
          message: "Unauthorized: This request doesn't belong to your university" 
        });
      }
      
      // Update the status to pending (0)
      const updatedRequest = await this.accessRequestService.updateStatus(requestId, 0);
      res.json(updatedRequest);
    } catch (err) {
      console.error("Error revoking request:", err);
      res.status(500).json({ message: "Error revoking request", error: err.message });
    }
  };

  /**
   * @function deleteRequest
   * @description Deletes an access request permanently.
   * @route DELETE /api/university/access-requests/:id
   * @param {Object} req - Express request object (expects `req.user.id` and `req.params.id`)
   * @param {Object} res - Express response object
   */
  deleteRequest = async (req, res) => {
    try {
      const universityId = req.user.id;
      const requestId = req.params.id;
      
      const request = await this.accessRequestService.findById(requestId);
      
      if (!request) {
        return res.status(404).json({ message: "Request not found" });
      }
      
      const requestUniversityId = request.university.toString ? 
                                 request.university.toString() : request.university;
      
      if (requestUniversityId !== universityId) {
        return res.status(403).json({ 
          message: "Unauthorized: This request doesn't belong to your university" 
        });
      }
      
      await this.accessRequestService.delete(requestId);
      res.json({ message: "Request deleted successfully" });
    } catch (err) {
      console.error("Error deleting request:", err);
      res.status(500).json({ message: "Error deleting request", error: err.message });
    }
  };
}

export default UniversityAccessRequestController;