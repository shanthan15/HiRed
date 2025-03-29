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
  
  async findById(id) {
    return await this.AccessRequest.findById(id);  // Changed from AccessRequestModel
  }
  
  async updateStatus(id, status) {
    return await this.AccessRequest.findByIdAndUpdate(  // Changed from AccessRequestModel
      id,
      { status },
      { new: true }
    );
  }
  
  async delete(id) {
    return await this.AccessRequest.findByIdAndDelete(id);  // Changed from AccessRequestModel
  }
  
  async create(requestData) {
    const newRequest = new this.AccessRequest(requestData);  // Changed from AccessRequestModel
    return await newRequest.save();
  }
  
}

export default AccessRequestService;