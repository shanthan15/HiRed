import { universitySignup, universityLogin } from '../controllers/universityLoginSignupController.js';
import UniversityModel from '../models/University.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

jest.mock('../models/University.js');
jest.mock('bcrypt');
jest.mock('jsonwebtoken');

describe('University Auth Controller', () => {
  let req, res;

  beforeEach(() => {
    req = { body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    jest.clearAllMocks();
  });

  // ========== SIGNUP ==========
  describe('universitySignup', () => {
    it('should register a new university and return token', async () => {
      req.body = {
        name: 'Dalhousie',
        email: 'dal@edu.com',
        password: 'securepass'
      };

      UniversityModel.findOne.mockResolvedValue(null); // user not found
      bcrypt.hash.mockResolvedValue('hashedpass');
      const mockSave = jest.fn().mockResolvedValue();

      UniversityModel.mockImplementation(() => ({
        name: req.body.name,
        email: req.body.email,
        password: 'hashedpass',
        save: mockSave,
        _id: 'uni123'
      }));

      jwt.sign.mockReturnValue('mock-jwt');

      await universitySignup(req, res);

      expect(UniversityModel.findOne).toHaveBeenCalledWith({ email: req.body.email });
      expect(bcrypt.hash).toHaveBeenCalledWith(req.body.password, 10);
      expect(mockSave).toHaveBeenCalled();
      expect(jwt.sign).toHaveBeenCalledWith(
        { id: 'uni123', email: req.body.email },
        expect.any(String),
        { expiresIn: '1h' }
      );
      expect(res.json).toHaveBeenCalledWith({
        message: 'University registered successfully!',
        university: expect.objectContaining({
          name: 'Dalhousie',
          email: 'dal@edu.com',
          password: expect.any(String) // ✅ allows any hashed string
        }),
        token: 'mock-jwt'
      });
    });

    it('should return 400 if email already exists', async () => {
      req.body = { email: 'exists@uni.com' };
      UniversityModel.findOne.mockResolvedValue({ email: req.body.email });

      await universitySignup(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Email already registered!' });
    });

    it('should return 500 on internal error during signup', async () => {
      req.body = { email: 'new@uni.com', password: 'pass', name: 'New' };
      UniversityModel.findOne.mockRejectedValue(new Error('DB error'));

      await universitySignup(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Error signing up',
        error: 'DB error'
      });
    });
  });

  // ========== LOGIN ==========
  describe('universityLogin', () => {
    it('should login and return token if credentials are valid', async () => {
      req.body = {
        email: 'uni@edu.com',
        password: 'mypassword'
      };

      const mockUniversity = { _id: 'uni1', email: req.body.email, password: 'hashedpass' };

      UniversityModel.findOne.mockResolvedValue(mockUniversity);
      bcrypt.compare.mockResolvedValue(true);
      jwt.sign.mockReturnValue('valid-jwt-token');

      await universityLogin(req, res);

      expect(UniversityModel.findOne).toHaveBeenCalledWith({ email: req.body.email });
      expect(bcrypt.compare).toHaveBeenCalledWith(req.body.password, 'hashedpass');
      expect(jwt.sign).toHaveBeenCalledWith(
        { id: mockUniversity._id, email: mockUniversity.email },
        expect.any(String),
        { expiresIn: '1h' }
      );
      expect(res.json).toHaveBeenCalledWith({
        message: 'Login successful',
        token: 'valid-jwt-token',
        university: mockUniversity
      });
    });

    it('should return 404 if university not found', async () => {
      req.body = { email: 'notfound@uni.com' };
      UniversityModel.findOne.mockResolvedValue(null);

      await universityLogin(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'User not found' });
    });

    it('should return 401 if password does not match', async () => {
      req.body = { email: 'uni@edu.com', password: 'wrong' };
      const mockUniversity = { email: req.body.email, password: 'hashedpass' };

      UniversityModel.findOne.mockResolvedValue(mockUniversity);
      bcrypt.compare.mockResolvedValue(false);

      await universityLogin(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: 'Incorrect password' });
    });

    it('should return 500 on internal error during login', async () => {
      req.body = { email: 'uni@edu.com' };
      UniversityModel.findOne.mockRejectedValue(new Error('Something broke'));

      await universityLogin(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: 'Internal Server Error' });
    });
  });
});
