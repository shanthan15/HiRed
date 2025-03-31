import AccessRequestService from '../services/accessRequestService.js';
 
/**
 * Controller for managing recruiter access requests to universities.
 */
class AccessRequestController {
  constructor(service = new AccessRequestService()) {
    this.service = service;
  }
 
  /**
   * GET all access requests made by the logged-in recruiter.
   * @route GET /api/access-requests
   * @returns {Object[]} List of access requests
   */
  getAllRequests = async (req, res) => {
    try {
      const requests = await this.service.getRequestsByRecruiterId(req.user.id);
      res.json(requests);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };
 
  /**
   * POST a new access request to a university.
   * @route POST /api/access-requests
   * @param {string} universityId - ID of the university to request access to
   * @returns {Object} Created access request
   */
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
 
  /**
   * Internal method to handle status update (approve/revoke).
   * @param {number} status - 1 for approved, 0 for revoked
   * @returns {Function} Express route handler
   */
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
 
  /**
   * Approve a request (status = 1).
   * @route PUT /api/access-requests/:id/approve
   */
  approveRequest = this._handleRequestStatus(1);

  /**
   * Revoke a request (status = 0).
   * @route PUT /api/access-requests/:id/revoke
   */
  revokeRequest = this._handleRequestStatus(0);
 
  /**
   * DELETE an access request.
   * @route DELETE /api/access-requests/:id
   * @returns {Object} Confirmation message
   */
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
 