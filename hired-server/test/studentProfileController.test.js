import { getStudentProfile, updateStudentProfile } from '../controllers/studentProfileController.js';
import StudentModel from '../models/Students.js';
import UniversityModel from '../models/University.js';
import bcrypt from 'bcrypt';

jest.mock('../models/Students.js');
jest.mock('../models/University.js');
jest.mock('bcrypt');

describe('Student Profile Controller', () => {
  const mockRequest = (user = {}, body = {}) => ({
    user,
    body
  });

  const mockResponse = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn()
  });

  const mockStudent = {
    _id: 'student123',
    name: 'John Doe',
    email: 'john@example.com',
    university: { _id: 'uni123', name: 'Test University' },
    toObject: jest.fn().mockReturnValue({
      _id: 'student123',
      name: 'John Doe',
      email: 'john@example.com',
      university: 'Test University'
    })
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getStudentProfile', () => {
    it('should return student profile with university name', async () => {
      const req = mockRequest({ id: 'student123' });
      const res = mockResponse();
      
      StudentModel.findById.mockImplementation(() => ({
        select: jest.fn().mockReturnThis(),
        populate: jest.fn().mockResolvedValue(mockStudent)
      }));

      await getStudentProfile(req, res);

      expect(StudentModel.findById).toHaveBeenCalledWith('student123');
      expect(res.json).toHaveBeenCalledWith({
        _id: 'student123',
        name: 'John Doe',
        email: 'john@example.com',
        university: 'Test University'
      });
    });

    it('should return 404 if student not found', async () => {
      const req = mockRequest({ id: 'invalid' });
      const res = mockResponse();

      StudentModel.findById.mockImplementation(() => ({
        select: jest.fn().mockReturnThis(),
        populate: jest.fn().mockResolvedValue(null)
      }));

      await getStudentProfile(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Student not found' });
    });

    it('should handle server errors', async () => {
      const req = mockRequest({ id: 'student123' });
      const res = mockResponse();
      const error = new Error('Database error');

      StudentModel.findById.mockImplementation(() => {
        throw error;
      });

      await getStudentProfile(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Error fetching profile',
        error: 'Database error'
      });
    });
  });

  describe('updateStudentProfile', () => {
    it('should update profile with university name conversion', async () => {
      const req = mockRequest(
        { id: 'student123' },
        { 
          name: 'Updated Name',
          university: 'New University',
          password: 'newpassword'
        }
      );
      const res = mockResponse();
      
      const mockUniversity = { 
        _id: 'newUni123', 
        name: 'New University' 
      };
      
      const updatedStudent = {
        ...mockStudent,
        name: 'Updated Name',
        university: mockUniversity,
        toObject: jest.fn().mockReturnValue({
          ...mockStudent.toObject(),
          name: 'Updated Name',
          university: 'New University'
        })
      };

      UniversityModel.findOne.mockResolvedValue(mockUniversity);
      bcrypt.genSalt.mockResolvedValue('salt123');
      bcrypt.hash.mockResolvedValue('hashedPassword');
      
      StudentModel.findByIdAndUpdate.mockImplementation(() => ({
        select: jest.fn().mockReturnThis(),
        populate: jest.fn().mockResolvedValue(updatedStudent)
      }));

      await updateStudentProfile(req, res);

      expect(res.json).toHaveBeenCalledWith({
        message: 'Profile updated successfully',
        student: {
          _id: 'student123',
          name: 'Updated Name',
          email: 'john@example.com',
          university: 'New University'
        }
      });
    });

    it('should return 400 for invalid university name', async () => {
      const req = mockRequest(
        { id: 'student123' },
        { university: 'Invalid University' }
      );
      const res = mockResponse();

      UniversityModel.findOne.mockResolvedValue(null);

      await updateStudentProfile(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: 'University not found. Please provide a valid university name.'
      });
    });

    it('should update profile without university/password', async () => {
      const req = mockRequest(
        { id: 'student123' },
        { name: 'Updated Name' }
      );
      const res = mockResponse();

      const updatedStudent = {
        ...mockStudent,
        name: 'Updated Name',
        toObject: jest.fn().mockReturnValue({
          ...mockStudent.toObject(),
          name: 'Updated Name'
        })
      };

      StudentModel.findByIdAndUpdate.mockImplementation(() => ({
        select: jest.fn().mockReturnThis(),
        populate: jest.fn().mockResolvedValue(updatedStudent)
      }));

      await updateStudentProfile(req, res);

      expect(UniversityModel.findOne).not.toHaveBeenCalled();
      expect(bcrypt.genSalt).not.toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        message: 'Profile updated successfully',
        student: expect.objectContaining({ name: 'Updated Name' })
      });
    });

    it('should return 404 if student not found during update', async () => {
      const req = mockRequest({ id: 'invalid' }, { name: 'Updated' });
      const res = mockResponse();

      StudentModel.findByIdAndUpdate.mockImplementation(() => ({
        select: jest.fn().mockReturnThis(),
        populate: jest.fn().mockResolvedValue(null)
      }));

      await updateStudentProfile(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Student not found' });
    });

    it('should handle server errors during update', async () => {
      const req = mockRequest({ id: 'student123' }, {});
      const res = mockResponse();
      const error = new Error('Update failed');

      StudentModel.findByIdAndUpdate.mockImplementation(() => {
        throw error;
      });

      await updateStudentProfile(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Error updating profile',
        error: 'Update failed'
      });
    });
  });
});