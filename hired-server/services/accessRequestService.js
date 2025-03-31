// services/AccessRequestService.js
import AccessRequest from '../models/AccessRequest.js';

class AccessRequestService {
  constructor(AccessRequestDependency = AccessRequest) {
    // Allow dependency injection for testing
    this.AccessRequest = AccessRequestDependency;
  }


  /**
   * Get all access requests submitted by a specific recruiter
   * @param {string} recruiterId 
   * @returns {Promise<Array>}
   */

  async getRequestsByRecruiterId(recruiterId) {
    return await this.AccessRequest.find({ recruiter: recruiterId })
      .populate('university', 'name');
  }



  /**
   * Create a new access request from a recruiter to a university
   * @param {string} recruiterId 
   * @param {string} universityId 
   * @returns {Promise<object>}
   */

  async createAccessRequest(recruiterId, universityId) {
    // Check for existing request
    const existingRequest = await this.AccessRequest.findOne({
      recruiter: recruiterId,
      university: universityId
    });

    if (existingRequest) {
      return { error: 'Request already exists' };
    }

    // Create new request
    const newRequest = new this.AccessRequest({
      recruiter: recruiterId,
      university: universityId,
      status: 0
    });

    await newRequest.save();
    return { data: newRequest };
  }


  /**
   * Update the status of an access request
   * @param {string} requestId 
   * @param {string} recruiterId 
   * @param {number} status 
   * @returns {Promise<object>}
   */

  async updateAccessRequestStatus(requestId, recruiterId, status) {
    // Find and update the request
    const request = await this.AccessRequest.findOneAndUpdate(
      { _id: requestId, recruiter: recruiterId },
      { status: status },
      { new: true }
    ).populate('university', 'name');
    
    if (!request) {
      return { error: 'Request not found' };
    }
    
    return { data: request };
  }

  /**
   * Delete an access request by recruiter
   * @param {string} requestId 
   * @param {string} recruiterId 
   * @returns {Promise<object>}
   */


  async deleteAccessRequest(requestId, recruiterId) {
    const request = await this.AccessRequest.findOneAndDelete({
      _id: requestId,
      recruiter: recruiterId
    });
    
    if (!request) {
      return { error: 'Request not found' };
    }
    
    return { data: request };
  }

  async findAll(query = {}) {
    return await this.AccessRequest.find(query)  // Changed from AccessRequestModel
      .populate('recruiter', 'name company email')
      .populate('university', 'name');
  }

    /**
   * Find a single access request by ID
   * @param {string} id 
   * @returns {Promise<object|null>}
   */
  
  async findById(id) {
    return await this.AccessRequest.findById(id);  // Changed from AccessRequestModel
  }

   /**
   * Update the status of a request by ID
   * @param {string} id 
   * @param {number} status 
   * @returns {Promise<object|null>}
   */
  
  async updateStatus(id, status) {
    return await this.AccessRequest.findByIdAndUpdate(  // Changed from AccessRequestModel
      id,
      { status },
      { new: true }
    );
  }
  
 /**
   * Delete an access request by ID
   * @param {string} id 
   * @returns {Promise<object|null>}
   */

  async delete(id) {
    return await this.AccessRequest.findByIdAndDelete(id);  // Changed from AccessRequestModel
  }

   /**
   * Create a new access request document from provided data
   * @param {object} requestData 
   * @returns {Promise<object>}
   */
  
  async create(requestData) {
    const newRequest = new this.AccessRequest(requestData);  // Changed from AccessRequestModel
    return await newRequest.save();
  }
  
}

export default AccessRequestService;