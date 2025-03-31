import { resetPassword, forgotPassword } from '../controllers/studentPasswordController.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import StudentModel from '../models/Students.js';
import transporter from '../utils/mailer.js';

jest.mock('jsonwebtoken');
jest.mock('bcrypt');
jest.mock('../models/Students.js');
jest.mock('../utils/mailer.js');

describe('Student Password Controller', () => {
  const mockRequest = (body = {}, query = {}) => ({
    body,
    query
  });

  const mockResponse = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn()
  });

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.SECRET_KEY = 'test-secret';
    process.env.REACT_APP_FRONT_END_API_URL = 'http://localhost:3000';
  });

  describe('resetPassword', () => {
    it('should return 400 if no token provided', async () => {
      const req = mockRequest({ newPassword: 'newPass123' });
      const res = mockResponse();

      await resetPassword(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Token is required' });
    });

    it('should return 400 for invalid token', async () => {
      const req = mockRequest({ token: 'invalid-token', newPassword: 'newPass123' });
      const res = mockResponse();
      jwt.verify.mockImplementation(() => { throw new Error('Invalid token') });

      await resetPassword(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Invalid or expired token' });
    });

    it('should reset password successfully with valid token', async () => {
      const req = mockRequest({ token: 'valid-token', newPassword: 'newPass123' });
      const res = mockResponse();
      const mockDecoded = { email: 'test@example.com' };
      
      jwt.verify.mockReturnValue(mockDecoded);
      bcrypt.hash.mockResolvedValue('hashedPassword');
      StudentModel.findOneAndUpdate.mockResolvedValue(true);

      await resetPassword(req, res);

      expect(jwt.verify).toHaveBeenCalledWith('valid-token', 'test-secret');
      expect(bcrypt.hash).toHaveBeenCalledWith('newPass123', 10);
      expect(StudentModel.findOneAndUpdate).toHaveBeenCalledWith(
        { email: 'test@example.com' },
        { password: 'hashedPassword' }
      );
      expect(res.json).toHaveBeenCalledWith({ message: 'Password has been reset successfully!' });
    });

    it('should handle database errors during password reset', async () => {
      const req = mockRequest({ token: 'valid-token', newPassword: 'newPass123' });
      const res = mockResponse();
      jwt.verify.mockReturnValue({ email: 'test@example.com' });
      StudentModel.findOneAndUpdate.mockRejectedValue(new Error('DB error'));

      await resetPassword(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Invalid or expired token' });
    });
  });

  describe('forgotPassword', () => {
    it('should return 404 for unregistered email', async () => {
      const req = mockRequest({ email: 'unknown@example.com' });
      const res = mockResponse();
      StudentModel.findOne.mockResolvedValue(null);

      await forgotPassword(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: 'The email ID is not registered with us!'
      });
    });

    it('should send reset email for valid email', async () => {
      const req = mockRequest({ email: 'test@example.com' });
      const res = mockResponse();
      const mockStudent = { email: 'test@example.com' };
      
      StudentModel.findOne.mockResolvedValue(mockStudent);
      jwt.sign.mockReturnValue('test-token');
      transporter.sendMail.mockImplementation((options, callback) => callback(null, true));

      await forgotPassword(req, res);

      expect(jwt.sign).toHaveBeenCalledWith(
        { email: 'test@example.com' },
        'test-secret',
        { expiresIn: '15m' }
      );
      expect(transporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: 'test@example.com',
          subject: 'OTP for password reset',
          text: expect.stringContaining('http://localhost:3000/reset-password?token=test-token')
        }),
        expect.any(Function)
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'A recovery email has been sent to your email.'
      });
    });

    it('should handle email sending errors', async () => {
      const req = mockRequest({ email: 'test@example.com' });
      const res = mockResponse();
      StudentModel.findOne.mockResolvedValue({ email: 'test@example.com' });
      transporter.sendMail.mockImplementation((options, callback) => callback(new Error('SMTP error'), null));

      await forgotPassword(req, res);

      expect(res.status).not.toHaveBeenCalledWith(200);
      expect(res.json).not.toHaveBeenCalledWith({
        message: 'A recovery email has been sent to your email.'
      });
    });

    it('should handle server errors', async () => {
      const req = mockRequest({ email: 'test@example.com' });
      const res = mockResponse();
      StudentModel.findOne.mockRejectedValue(new Error('DB error'));

      await forgotPassword(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Internal Server Error'
      });
    });
  });
});