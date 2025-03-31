import { resetPassword, forgotPassword } from '../controllers/universityPasswordController.js';
import UniversityModel from '../models/University.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import transporter from '../utils/mailer.js';

jest.mock('../models/University.js');
jest.mock('jsonwebtoken');
jest.mock('bcrypt');
jest.mock('../utils/mailer.js');

describe('UniversityPasswordController', () => {
  let mockReq, mockRes;

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockReq = {
      body: {},
      query: {}
    };
    
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    // Setup environment variables
    process.env.SECRET_KEY = 'test_secret';
    process.env.REACT_APP_FRONT_END_API_URL = 'http://localhost:3000';
    process.env.EMAIL = 'test@example.com';
  });

  describe('resetPassword', () => {
    it('should reset password with valid token', async () => {
      mockReq.body = {
        token: 'valid_token',
        newPassword: 'newPassword123'
      };
      
      // Mock JWT verification
      jwt.verify.mockReturnValue({ email: 'test@university.edu' });
      
      // Mock bcrypt hashing
      bcrypt.hash.mockResolvedValue('hashed_password');
      
      // Mock database update
      UniversityModel.findOneAndUpdate.mockResolvedValue(true);

      await resetPassword(mockReq, mockRes);

      expect(jwt.verify).toHaveBeenCalledWith('valid_token', 'test_secret');
      expect(bcrypt.hash).toHaveBeenCalledWith('newPassword123', 10);
      expect(UniversityModel.findOneAndUpdate).toHaveBeenCalledWith(
        { email: 'test@university.edu' },
        { password: 'hashed_password' }
      );
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Password has been reset successfully!"
      });
    });

    it('should handle missing token', async () => {
      await resetPassword(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Token is required"
      });
    });

    it('should handle invalid/expired token', async () => {
      mockReq.body.token = 'invalid_token';
      jwt.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      await resetPassword(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Invalid or expired token"
      });
    });
  });

  describe('forgotPassword', () => {
    it('should send reset email for valid university', async () => {
      mockReq.body.email = 'valid@university.edu';
      const mockUniversity = { email: 'valid@university.edu' };
      
      // Mock database response
      UniversityModel.findOne.mockResolvedValue(mockUniversity);
      
      // Mock JWT signing
      jwt.sign.mockReturnValue('test_token');
      
      // Mock email transporter
      transporter.sendMail.mockImplementation((options, callback) => {
        callback(null, { success: true });
      });

      await forgotPassword(mockReq, mockRes);

      expect(UniversityModel.findOne).toHaveBeenCalledWith({
        email: 'valid@university.edu'
      });
      expect(jwt.sign).toHaveBeenCalledWith(
        { email: 'valid@university.edu' },
        'test_secret',
        { expiresIn: "15m" }
      );
      expect(transporter.sendMail).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "A recovery code has been sent to your email."
      });
    });

    it('should handle unregistered email', async () => {
      mockReq.body.email = 'unknown@university.edu';
      UniversityModel.findOne.mockResolvedValue(null);

      await forgotPassword(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "The email ID is not registered with us!"
      });
    });

    it('should handle database errors', async () => {
      mockReq.body.email = 'valid@university.edu';
      UniversityModel.findOne.mockRejectedValue(new Error('DB Error'));

      await forgotPassword(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Internal Server Error"
      });
    });
  });
});