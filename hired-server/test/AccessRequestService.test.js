import { jest } from '@jest/globals';
import AccessRequestService from '../services/AccessRequestService.js';

// Create explicit mocks for static methods
const mockFind = jest.fn();
const mockFindOne = jest.fn();
const mockFindOneAndDelete = jest.fn();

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
    mockFindOne.mockImplementation(() =>
      Promise.resolve({ id: 'existing' })
    );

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
});
