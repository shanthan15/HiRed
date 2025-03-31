import { resetPassword, forgotPassword } from '../controllers/universityPasswordController.js';
import UniversityModel from '../models/University.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import transporter from '../utils/mailer.js';

jest.mock('../models/University.js');
jest.mock('bcrypt');
jest.mock('jsonwebtoken');
jest.mock('../utils/mailer.js');

describe('University Password Controller', () => {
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
    it('should send reset email if university exists', async () => {
      req.body.email = 'uni@example.com';
      UniversityModel.findOne.mockResolvedValue({ email: req.body.email });
      jwt.sign.mockReturnValue('mock-token');

      transporter.sendMail.mockImplementation((options, callback) => {
        callback(null, 'Email sent');
      });

      await forgotPassword(req, res);

      expect(UniversityModel.findOne).toHaveBeenCalledWith({ email: req.body.email });
      expect(jwt.sign).toHaveBeenCalledWith(
        { email: req.body.email },
        expect.any(String),
        { expiresIn: '15m' }
      );
      expect(transporter.sendMail).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'A recovery code has been sent to your email.'
      });
    });

    it('should return 404 if university not found', async () => {
      req.body.email = 'missing@uni.com';
      UniversityModel.findOne.mockResolvedValue(null);

      await forgotPassword(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: 'The email ID is not registered with us!'
      });
    });

    it('should handle DB error gracefully', async () => {
      req.body.email = 'error@uni.com';
      UniversityModel.findOne.mockRejectedValue(new Error('DB error'));

      await forgotPassword(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Internal Server Error'
      });
    });

    it('should log and not crash if email sending fails', async () => {
      req.body.email = 'fail@uni.com';
      UniversityModel.findOne.mockResolvedValue({ email: req.body.email });
      jwt.sign.mockReturnValue('token');

      const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

      transporter.sendMail.mockImplementation((options, callback) => {
        callback(new Error('SMTP error'), null);
      });

      await forgotPassword(req, res);

      expect(logSpy).toHaveBeenCalledWith(expect.any(Error));
      logSpy.mockRestore();
    });
  });

  // ========== RESET PASSWORD ==========
  describe('resetPassword', () => {
    beforeEach(() => {
      req.body = { newPassword: 'New@Pass123' };
    });

    it('should reset password if token and password are valid (in body)', async () => {
      req.body.token = 'valid-token';
      jwt.verify.mockReturnValue({ email: 'uni@example.com' });
      bcrypt.hash.mockResolvedValue('hashed-pass');

      UniversityModel.findOneAndUpdate.mockResolvedValue({});

      await resetPassword(req, res);

      expect(jwt.verify).toHaveBeenCalledWith('valid-token', expect.any(String));
      expect(bcrypt.hash).toHaveBeenCalledWith('New@Pass123', 10);
      expect(UniversityModel.findOneAndUpdate).toHaveBeenCalledWith(
        { email: 'uni@example.com' },
        { password: 'hashed-pass' }
      );
      expect(res.json).toHaveBeenCalledWith({ message: 'Password has been reset successfully!' });
    });

    it('should reset password if token is in query', async () => {
      req.query.token = 'query-token';
      jwt.verify.mockReturnValue({ email: 'uni@example.com' });
      bcrypt.hash.mockResolvedValue('hashed-pass');

      await resetPassword(req, res);

      expect(jwt.verify).toHaveBeenCalledWith('query-token', expect.any(String));
      expect(res.json).toHaveBeenCalledWith({ message: 'Password has been reset successfully!' });
    });

    it('should return 400 if token is missing', async () => {
      await resetPassword(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Token is required' });
    });

    it('should return 400 if token is invalid/expired', async () => {
      req.body.token = 'invalid-token';
      jwt.verify.mockImplementation(() => {
        throw new Error('Token expired');
      });

      await resetPassword(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Invalid or expired token'
      });
    });
  });
});
