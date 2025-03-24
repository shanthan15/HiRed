import { jest } from '@jest/globals';
import AccessRequestService from '../services/accessRequestService.js';

// Create explicit mocks for static methods
const mockFind = jest.fn();
const mockFindOne = jest.fn();
const mockFindOneAndDelete = jest.fn();
const mockFindOneAndUpdate = jest.fn();
const mockFindById = jest.fn();
const mockFindByIdAndUpdate = jest.fn();
const mockFindByIdAndDelete = jest.fn();

// Define a fake constructor (class) for AccessRequest so that we can use "new"
class FakeAccessRequest {
  constructor(data) {
    Object.assign(this, data);
  }
  save() {
    return Promise.resolve(this);
  }
}

// Attach the static methods to the fake constructor.
FakeAccessRequest.find = mockFind;
FakeAccessRequest.findOne = mockFindOne;
FakeAccessRequest.findOneAndDelete = mockFindOneAndDelete;
FakeAccessRequest.findOneAndUpdate = mockFindOneAndUpdate;
FakeAccessRequest.findById = mockFindById;
FakeAccessRequest.findByIdAndUpdate = mockFindByIdAndUpdate;
FakeAccessRequest.findByIdAndDelete = mockFindByIdAndDelete;

describe('AccessRequestService', () => {
  let service;
  const validRecruiterId = '507f191e810c19729de860ea';
  const validUniversityId = '507f191e810c19729de860eb';
  const validRequestId = '507f191e810c19729de860ff';

  beforeEach(() => {
    // Inject the fake constructor into the service.
    service = new AccessRequestService(FakeAccessRequest);
    jest.clearAllMocks();
  });

  it('should return access requests for the given recruiterId', async () => {
    mockFind.mockImplementation(() => ({
      populate: () => Promise.resolve([{ id: 1 }, { id: 2 }])
    }));

    const result = await service.getRequestsByRecruiterId(validRecruiterId);

    expect(mockFind).toHaveBeenCalledWith({ recruiter: validRecruiterId });
    expect(result).toEqual([{ id: 1 }, { id: 2 }]);
  }, 10000);

  it('should return error if access request already exists', async () => {
    mockFindOne.mockImplementation(() => Promise.resolve({ id: 'existing' }));

    const result = await service.createAccessRequest(validRecruiterId, validUniversityId);

    expect(mockFindOne).toHaveBeenCalledWith({
      recruiter: validRecruiterId,
      university: validUniversityId,
    });
    expect(result).toEqual({ error: 'Request already exists' });
  }, 10000);

  it('should create a new access request if none exists', async () => {
    // Force findOne to return null.
    mockFindOne.mockImplementation(() => Promise.resolve(null));

    const result = await service.createAccessRequest(validRecruiterId, 'newUniversity');

    // The created object should contain the provided data and status 0.
    expect(result.data).toEqual(
      expect.objectContaining({
        recruiter: validRecruiterId,
        university: 'newUniversity',
        status: 0,
      })
    );
  }, 10000);

  it('should delete and return the access request if found', async () => {
    mockFindOneAndDelete.mockImplementation(() =>
      Promise.resolve({ id: validRequestId })
    );

    const result = await service.deleteAccessRequest(validRequestId, validRecruiterId);

    expect(mockFindOneAndDelete).toHaveBeenCalledWith({
      _id: validRequestId,
      recruiter: validRecruiterId,
    });
    expect(result).toEqual({ data: { id: validRequestId } });
  }, 10000);

  it('should return error if access request is not found when deleting', async () => {
    mockFindOneAndDelete.mockImplementation(() => Promise.resolve(null));

    const result = await service.deleteAccessRequest(validRequestId, validRecruiterId);

    expect(mockFindOneAndDelete).toHaveBeenCalledWith({
      _id: validRequestId,
      recruiter: validRecruiterId,
    });
    expect(result).toEqual({ error: 'Request not found' });
  }, 10000);

  // New tests for additional functions

  it('should update access request status if found', async () => {
    const updatedRequest = { id: validRequestId, status: 1, university: { name: 'Test University' } };
    mockFindOneAndUpdate.mockImplementation(() => ({
      populate: () => Promise.resolve(updatedRequest)
    }));

    const result = await service.updateAccessRequestStatus(validRequestId, validRecruiterId, 1);

    expect(mockFindOneAndUpdate).toHaveBeenCalledWith(
      { _id: validRequestId, recruiter: validRecruiterId },
      { status: 1 },
      { new: true }
    );
    expect(result).toEqual({ data: updatedRequest });
  }, 10000);

  it('should return error if access request not found during update status', async () => {
    mockFindOneAndUpdate.mockImplementation(() => ({
      populate: () => Promise.resolve(null)
    }));

    const result = await service.updateAccessRequestStatus(validRequestId, validRecruiterId, 1);

    expect(mockFindOneAndUpdate).toHaveBeenCalledWith(
      { _id: validRequestId, recruiter: validRecruiterId },
      { status: 1 },
      { new: true }
    );
    expect(result).toEqual({ error: 'Request not found' });
  }, 10000);

  it('should find all access requests matching query', async () => {
    const fakeData = [{ id: 1 }, { id: 2 }];
    // Simulate chained populates.
    mockFind.mockImplementation(() => ({
      populate: () => ({
        populate: () => Promise.resolve(fakeData)
      })
    }));

    const result = await service.findAll({ status: 0 });
    expect(mockFind).toHaveBeenCalledWith({ status: 0 });
    expect(result).toEqual(fakeData);
  }, 10000);

  it('should find access request by id', async () => {
    const fakeRequest = { id: validRequestId, status: 0 };
    mockFindById.mockImplementation(() => Promise.resolve(fakeRequest));

    const result = await service.findById(validRequestId);
    expect(mockFindById).toHaveBeenCalledWith(validRequestId);
    expect(result).toEqual(fakeRequest);
  }, 10000);

  it('should update status of access request', async () => {
    const updated = { id: validRequestId, status: 2 };
    mockFindByIdAndUpdate.mockImplementation(() => Promise.resolve(updated));

    const result = await service.updateStatus(validRequestId, 2);
    expect(mockFindByIdAndUpdate).toHaveBeenCalledWith(
      validRequestId,
      { status: 2 },
      { new: true }
    );
    expect(result).toEqual(updated);
  }, 10000);

  it('should delete access request by id', async () => {
    const deleted = { id: validRequestId };
    mockFindByIdAndDelete.mockImplementation(() => Promise.resolve(deleted));

    const result = await service.delete(validRequestId);
    expect(mockFindByIdAndDelete).toHaveBeenCalledWith(validRequestId);
    expect(result).toEqual(deleted);
  }, 10000);

  it('should create a new access request using create method', async () => {
    const requestData = { recruiter: validRecruiterId, university: validUniversityId, status: 0 };
    // The "create" method uses "new" and then save which returns the object.
    const result = await service.create(requestData);
    expect(result).toEqual(expect.objectContaining(requestData));
  }, 10000);
});
