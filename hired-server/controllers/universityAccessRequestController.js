// controllers/universityAccessRequestController.js
import AccessRequestService from "../services/accessRequestService.js";

class UniversityAccessRequestController {
  constructor() {
    this.accessRequestService = new AccessRequestService();
  }

  getAllRequests = async (req, res) => {
    try {
      // For university routes, we use the university ID from the token
      // to filter access requests
      const universityId = req.user.id;
      
      console.log("Fetching access requests for university ID:", universityId);
      
      // Assuming your AccessRequestService has or can have this method
      // that finds all requests where university field matches the given ID
      const requests = await this.accessRequestService.findAll({ university: universityId });
      
      console.log(`Found ${requests.length} access requests for university`);
      
      res.json(requests);
    } catch (err) {
      console.error("Error in getAllRequests for university:", err);
      res.status(500).json({ message: "Error fetching requests", error: err.message });
    }
  };

  createRequest = async (req, res) => {
    // Universities typically don't create access requests, but including for completeness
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

  approveRequest = async (req, res) => {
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
      
      // Update the status to approved (1)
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

  deleteRequest = async (req, res) => {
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
      
      await this.accessRequestService.delete(requestId);
      res.json({ message: "Request deleted successfully" });
    } catch (err) {
      console.error("Error deleting request:", err);
      res.status(500).json({ message: "Error deleting request", error: err.message });
    }
  };
}

export default UniversityAccessRequestController;