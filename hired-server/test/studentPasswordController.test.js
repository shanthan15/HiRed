import { resetPassword, forgotPassword } from '../controllers/studentPasswordController.js';
import StudentModel from '../models/Students.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import transporter from '../utils/mailer.js';

jest.mock('../models/Students.js');
jest.mock('bcrypt');
jest.mock('jsonwebtoken');
jest.mock('../utils/mailer.js');

describe('Student Password Controller', () => {
  let req, res;

  beforeEach(() => {
    req = { body: {}, query: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    jest.clearAllMocks();
  });

  // ========== FORGOT PASSWORD ==========
  describe('forgotPassword', () => {
    it('should send reset email if student exists', async () => {
      req.body.email = 'student@example.com';
      const mockStudent = { email: req.body.email };
      StudentModel.findOne.mockResolvedValue(mockStudent);
      jwt.sign.mockReturnValue('mocked-jwt-token');

      transporter.sendMail.mockImplementation((opts, callback) => {
        callback(null, 'sent');
      });

      await forgotPassword(req, res);

      expect(StudentModel.findOne).toHaveBeenCalledWith({ email: req.body.email });
      expect(jwt.sign).toHaveBeenCalledWith(
        { email: req.body.email },
        expect.any(String),
        { expiresIn: '15m' }
      );
      expect(transporter.sendMail).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'A recovery email has been sent to your email.'
      });
    });

    it('should return 404 if student not found', async () => {
      req.body.email = 'unknown@example.com';
      StudentModel.findOne.mockResolvedValue(null);

      await forgotPassword(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: 'The email ID is not registered with us!'
      });
    });

    it('should return 500 if DB error occurs', async () => {
      req.body.email = 'student@example.com';
      StudentModel.findOne.mockRejectedValue(new Error('DB error'));

      await forgotPassword(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Internal Server Error'
      });
    });

    it('should log error if sendMail fails but not crash', async () => {
      req.body.email = 'student@example.com';
      StudentModel.findOne.mockResolvedValue({ email: req.body.email });
      jwt.sign.mockReturnValue('mock-token');

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

      transporter.sendMail.mockImplementation((opts, callback) => {
        callback(new Error('SMTP failed'), null);
      });

      await forgotPassword(req, res);

      expect(consoleSpy).toHaveBeenCalledWith(expect.any(Error));
      consoleSpy.mockRestore();
    });
  });

  // ========== RESET PASSWORD ==========
  describe('resetPassword', () => {
    beforeEach(() => {
      req.body = { newPassword: 'New@12345' };
    });

    it('should reset password if token and new password are valid', async () => {
      req.body.token = 'valid-token';
      jwt.verify.mockReturnValue({ email: 'student@example.com' });
      bcrypt.hash.mockResolvedValue('hashed-password');

      StudentModel.findOneAndUpdate.mockResolvedValue({});

      await resetPassword(req, res);

      expect(jwt.verify).toHaveBeenCalledWith('valid-token', expect.any(String));
      expect(bcrypt.hash).toHaveBeenCalledWith('New@12345', 10);
      expect(StudentModel.findOneAndUpdate).toHaveBeenCalledWith(
        { email: 'student@example.com' },
        { password: 'hashed-password' }
      );
      expect(res.json).toHaveBeenCalledWith({ message: 'Password has been reset successfully!' });
    });

    it('should reset password if token is passed in query', async () => {
      req.query.token = 'valid-query-token';
      jwt.verify.mockReturnValue({ email: 'student@example.com' });
      bcrypt.hash.mockResolvedValue('hashed-password');

      await resetPassword(req, res);

      expect(jwt.verify).toHaveBeenCalledWith('valid-query-token', expect.any(String));
      expect(res.json).toHaveBeenCalledWith({ message: 'Password has been reset successfully!' });
    });

    it('should return 400 if token is missing', async () => {
      await resetPassword(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Token is required' });
    });

    it('should return 400 if password is weak', async () => {
      req.body.token = 'token';
      req.body.newPassword = 'weakpass';

      await resetPassword(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: expect.stringContaining('Password must be')
      });
    });

    it('should return 400 for invalid or expired token', async () => {
      req.body.token = 'bad-token';
      jwt.verify.mockImplementation(() => {
        throw new Error('invalid');
      });

      await resetPassword(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Invalid or expired token'
      });
    });
  });
});
