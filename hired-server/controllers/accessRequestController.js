import AccessRequestService from '../services/accessRequestService.js';

/**
 * @class AccessRequestController
 * @description Handles HTTP requests related to recruiter-university access requests.
 */
class AccessRequestController {
  constructor() {
    /**
     * @property {AccessRequestService} service - Service instance to handle business logic
     */
    this.service = new AccessRequestService();
  }

  /**
   * @function getAllRequests
   * @description Retrieves all access requests submitted by the logged-in recruiter.
   *
   * @param {Object} req - Express request object
   * @param {Object} req.user - Authenticated user data (recruiter)
   * @param {Object} res - Express response object
   * 
   * @returns {Object} JSON list of access requests or error message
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
   * @function createRequest
   * @description Submits a new access request to a university by the recruiter.
   *
   * @param {Object} req - Express request object
   * @param {string} req.body.universityId - ID of the university being requested
   * @param {Object} req.user - Authenticated user data (recruiter)
   * @param {Object} res - Express response object
   * 
   * @returns {Object} JSON confirmation of request creation or error message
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
   * @function approveRequest
   * @description Approves a specific access request.
   *
   * @param {Object} req - Express request object
   * @param {string} req.params.id - ID of the access request to approve
   * @param {Object} req.user - Authenticated user data (recruiter)
   * @param {Object} res - Express response object
   * 
   * @returns {Object} JSON confirmation of approval or error message
   */
  approveRequest = async (req, res) => {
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
   * @function revokeRequest
   * @description Revokes (disapproves) a specific access request.
   *
   * @param {Object} req - Express request object
   * @param {string} req.params.id - ID of the access request to revoke
   * @param {Object} req.user - Authenticated user data (recruiter)
   * @param {Object} res - Express response object
   * 
   * @returns {Object} JSON confirmation of revocation or error message
   */
  revokeRequest = async (req, res) => {
    try {
      const requestId = req.params.id;
      const recruiterId = req.user.id;
      
      const result = await this.service.updateAccessRequestStatus(requestId, recruiterId, 0);
      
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

  /**
   * @function deleteRequest
   * @description Deletes (rejects) an access request made to a university.
   *
   * @param {Object} req - Express request object
   * @param {string} req.params.id - ID of the access request to delete
   * @param {Object} req.user - Authenticated user data (recruiter)
   * @param {Object} res - Express response object
   * 
   * @returns {Object} JSON response confirming deletion or error message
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