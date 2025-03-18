// services/AccessRequestService.js
import AccessRequest from '../models/AccessRequest.js';

class AccessRequestService {
  constructor(AccessRequestDependency = AccessRequest) {
    // Allow dependency injection for testing
    this.AccessRequest = AccessRequestDependency;
  }

  async getRequestsByRecruiterId(recruiterId) {
    return await this.AccessRequest.find({ recruiter: recruiterId })
      .populate('university', 'name');
  }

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
}

export default AccessRequestService;
