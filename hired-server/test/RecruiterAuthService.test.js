// test/RecruiterAuthService.test.js
import { jest } from '@jest/globals';
import RecruiterAuthService from '../services/recruiterAuthService.js';

// --- Create explicit mock objects for each dependency method ---
const mockFindOne = jest.fn();
const mockSave = jest.fn();

// Create a mock Recruiter constructor that returns an object with a save method.
const mockRecruiterConstructor = jest.fn((data) => ({ ...data, save: mockSave }));
// Also attach a static findOne method.
mockRecruiterConstructor.findOne = mockFindOne;

const mockBcrypt = {
  compare: jest.fn()
};

const mockJwt = {
  sign: jest.fn()
};

describe('RecruiterAuthService', () => {
  let service;
  const validRecruiterId = '507f191e810c19729de860ea';
  
  beforeEach(() => {
    // 4. Create a new instance with injected mocks.
    service = new RecruiterAuthService({
      Recruiter: mockRecruiterConstructor,
      bcrypt: mockBcrypt,
      jwt: mockJwt
    });
    jest.clearAllMocks();
    process.env.SECRET_KEY = 'testsecret';
  });
  
  it('should call findRecruiterByEmail correctly', async () => {
    // 5. Use explicit promise implementation.
    const fakeRecruiter = { email: 'test@example.com', _id: validRecruiterId };
    mockFindOne.mockImplementation(() => Promise.resolve(fakeRecruiter));
    
    // 6. Await the result.
    const result = await service.findRecruiterByEmail('test@example.com');
    
    // 7. Assertions.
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
});
