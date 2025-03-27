import { jest } from '@jest/globals';
import RecruiterAuthService from '../services/recruiterAuthService.js';

// --- Create explicit mock objects for each dependency method ---
const mockFindOne = jest.fn();
const mockSave = jest.fn();

// Create a mock Recruiter constructor that returns an object with a save method.
const mockRecruiterConstructor = jest.fn((data) => ({ ...data, save: mockSave }));
// Also attach static methods.
mockRecruiterConstructor.findOne = mockFindOne;

const mockBcrypt = {
  compare: jest.fn(),
  genSalt: jest.fn(),
  hash: jest.fn(),
};

const mockJwt = {
  sign: jest.fn()
};

describe('RecruiterAuthService', () => {
  let service;
  const validRecruiterId = '507f191e810c19729de860ea';
  
  beforeEach(() => {
    // Create a new instance with injected mocks.
    service = new RecruiterAuthService({
      Recruiter: mockRecruiterConstructor,
      bcrypt: mockBcrypt,
      jwt: mockJwt
    });
    jest.clearAllMocks();
    process.env.SECRET_KEY = 'testsecret';
  });
  
  it('should call findRecruiterByEmail correctly', async () => {
    const fakeRecruiter = { email: 'test@example.com', _id: validRecruiterId };
    mockFindOne.mockImplementation(() => Promise.resolve(fakeRecruiter));
    
    const result = await service.findRecruiterByEmail('test@example.com');
    
    expect(mockFindOne).toHaveBeenCalledWith({ email: 'test@example.com' });
    expect(result).toEqual(fakeRecruiter);
  }, 10000);
  
  it('should create a recruiter, save it, and return token and recruiter', async () => {
    const recruiterData = { email: 'new@example.com', password: 'password123' };
    // Simulate save() returning a resolved promise.
    mockSave.mockImplementation(() => Promise.resolve());
    // Simulate jwt.sign returning a token.
    mockJwt.sign.mockReturnValue('fakeToken');
    
    const result = await service.createRecruiter(recruiterData);
    
    expect(mockSave).toHaveBeenCalled();
    expect(mockJwt.sign).toHaveBeenCalledWith(
      { id: result.recruiter._id, email: result.recruiter.email },
      process.env.SECRET_KEY,
      { expiresIn: '1h' }
    );
    expect(result).toEqual({ token: 'fakeToken', recruiter: result.recruiter });
  }, 10000);
  
  it('should return error if recruiter not found on authenticateRecruiter', async () => {
    mockFindOne.mockImplementation(() => Promise.resolve(null));
    
    const result = await service.authenticateRecruiter('nonexistent@example.com', 'password');
    
    expect(mockFindOne).toHaveBeenCalledWith({ email: 'nonexistent@example.com' });
    expect(result).toEqual({ success: false, message: 'Invalid credentials' });
  }, 10000);
  
  it('should return error if password does not match in authenticateRecruiter', async () => {
    const fakeRecruiter = { email: 'test@example.com', password: 'hashedpassword', _id: validRecruiterId };
    mockFindOne.mockImplementation(() => Promise.resolve(fakeRecruiter));
    mockBcrypt.compare.mockImplementation(() => Promise.resolve(false));
    
    const result = await service.authenticateRecruiter('test@example.com', 'wrongpassword');
    
    expect(mockBcrypt.compare).toHaveBeenCalledWith('wrongpassword', fakeRecruiter.password);
    expect(result).toEqual({ success: false, message: 'Invalid credentials' });
  }, 10000);
  
  it('should return token and recruiter on valid authenticateRecruiter', async () => {
    const fakeRecruiter = { email: 'test@example.com', password: 'hashedpassword', _id: validRecruiterId };
    mockFindOne.mockImplementation(() => Promise.resolve(fakeRecruiter));
    mockBcrypt.compare.mockImplementation(() => Promise.resolve(true));
    mockJwt.sign.mockReturnValue('validToken');
    
    const result = await service.authenticateRecruiter('test@example.com', 'correctpassword');
    
    expect(mockBcrypt.compare).toHaveBeenCalledWith('correctpassword', fakeRecruiter.password);
    expect(mockJwt.sign).toHaveBeenCalledWith(
      { id: fakeRecruiter._id, email: fakeRecruiter.email },
      process.env.SECRET_KEY,
      { expiresIn: '1h' }
    );
    expect(result).toEqual({ success: true, token: 'validToken', recruiter: fakeRecruiter });
  }, 10000);

  // Additional tests for uncovered functions

  it('should find recruiter by id and exclude password', async () => {
    const fakeRecruiter = { _id: validRecruiterId, email: 'test@example.com', password: 'hashedpassword' };
    const fakeSelect = jest.fn(() => Promise.resolve({ _id: validRecruiterId, email: 'test@example.com' }));
    // Mock findById on the Recruiter model.
    mockRecruiterConstructor.findById = jest.fn(() => ({ select: fakeSelect }));
    
    const result = await service.findRecruiterById(validRecruiterId);
    
    expect(mockRecruiterConstructor.findById).toHaveBeenCalledWith(validRecruiterId);
    expect(fakeSelect).toHaveBeenCalledWith('-password');
    expect(result).toEqual({ _id: validRecruiterId, email: 'test@example.com' });
  }, 10000);
  
  it('should return recruiters with pagination for findAllRecruiters', async () => {
    const fakeRecruiters = [{ _id: '1', email: 'a@example.com' }, { _id: '2', email: 'b@example.com' }];
    const page = 2;
    const limit = 5;
    const skip = (page - 1) * limit; // 5
    
    // Create chained mocks for find() method.
    const fakeSort = jest.fn(() => Promise.resolve(fakeRecruiters));
    const fakeLimit = jest.fn(() => ({ sort: fakeSort }));
    const fakeSkip = jest.fn(() => ({ limit: fakeLimit }));
    const fakeSelect = jest.fn(() => ({ skip: fakeSkip }));
    mockRecruiterConstructor.find = jest.fn(() => ({ select: fakeSelect }));
    // Setup countDocuments
    mockRecruiterConstructor.countDocuments = jest.fn(() => Promise.resolve(12));
    
    const result = await service.findAllRecruiters(page, limit);
    
    expect(mockRecruiterConstructor.find).toHaveBeenCalledWith({});
    expect(fakeSelect).toHaveBeenCalledWith('-password');
    expect(fakeSkip).toHaveBeenCalledWith(skip);
    expect(fakeLimit).toHaveBeenCalledWith(limit);
    expect(fakeSort).toHaveBeenCalledWith({ createdAt: -1 });
    expect(mockRecruiterConstructor.countDocuments).toHaveBeenCalled();
    expect(result).toEqual({
      recruiters: fakeRecruiters,
      pagination: {
        total: 12,
        page: page,
        pages: Math.ceil(12 / limit)
      }
    });
  }, 10000);
  
  it('should update recruiter with password hashing if password is provided', async () => {
    const updateData = { email: 'update@example.com', password: 'newpass' };
    const hashedPassword = 'hashedNewPass';
    mockBcrypt.genSalt.mockImplementation(() => Promise.resolve('salt'));
    mockBcrypt.hash.mockImplementation(() => Promise.resolve(hashedPassword));
    const fakeSelect = jest.fn(() => Promise.resolve({ _id: validRecruiterId, email: 'update@example.com', password: hashedPassword }));
    // Mock findByIdAndUpdate chain.
    mockRecruiterConstructor.findByIdAndUpdate = jest.fn(() => ({ select: fakeSelect }));
    
    const result = await service.updateRecruiter(validRecruiterId, updateData);
    
    expect(mockBcrypt.genSalt).toHaveBeenCalledWith(10);
    expect(mockBcrypt.hash).toHaveBeenCalledWith('newpass', 'salt');
    expect(mockRecruiterConstructor.findByIdAndUpdate).toHaveBeenCalledWith(
      validRecruiterId,
      { $set: { email: 'update@example.com', password: hashedPassword } },
      { new: true, runValidators: true }
    );
    expect(fakeSelect).toHaveBeenCalledWith('-password');
    expect(result).toEqual({ _id: validRecruiterId, email: 'update@example.com', password: hashedPassword });
  }, 10000);
  
  it('should update recruiter without password change if password is not provided', async () => {
    const updateData = { email: 'update@example.com' };
    const fakeSelect = jest.fn(() => Promise.resolve({ _id: validRecruiterId, email: 'update@example.com' }));
    // Mock findByIdAndUpdate chain.
    mockRecruiterConstructor.findByIdAndUpdate = jest.fn(() => ({ select: fakeSelect }));
    
    const result = await service.updateRecruiter(validRecruiterId, updateData);
    
    expect(mockRecruiterConstructor.findByIdAndUpdate).toHaveBeenCalledWith(
      validRecruiterId,
      { $set: updateData },
      { new: true, runValidators: true }
    );
    expect(fakeSelect).toHaveBeenCalledWith('-password');
    expect(result).toEqual({ _id: validRecruiterId, email: 'update@example.com' });
  }, 10000);
});
