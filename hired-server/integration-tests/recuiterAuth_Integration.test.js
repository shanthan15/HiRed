import RecruiterAuthController from '../controllers/recruiterAuthController.js';
import Recruiter from '../models/Recruiter.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import config from '../utils/config.js';

jest.mock('../models/Recruiter.js');

describe('RecruiterAuthController Integration Tests', () => {
  let controller;
  const mockRecruiter = {
    _id: '123',
    name: 'Test Recruiter',
    email: 'test@example.com',
    company: 'Test Corp',
    password: 'hashedPassword',
    toObject: () => ({
      _id: '123',
      name: 'Test Recruiter',
      email: 'test@example.com',
      company: 'Test Corp',
      password: 'hashedPassword'
    })
  };

  // Create a standard mock response object
  const createMockRes = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  });

  beforeEach(() => {
    controller = new RecruiterAuthController();
    jest.clearAllMocks();
  });

  describe('Recruiter Management', () => {
    it('should retrieve recruiter by ID', async () => {
      const req = { params: { id: mockRecruiter._id } };
      const res = createMockRes();

      // Mock the method chain properly
      Recruiter.findById.mockImplementation(() => ({
        select: jest.fn().mockResolvedValue(mockRecruiter)
      }));

      await controller.getRecruiter(req, res);

      expect(Recruiter.findById).toHaveBeenCalledWith(mockRecruiter._id);
      expect(res.json).toHaveBeenCalledWith({ recruiter: mockRecruiter });
    });

    it('should update recruiter details', async () => {
      const updateData = { name: 'Updated Name' };
      const req = {
        params: { id: mockRecruiter._id },
        body: updateData
      };
      const res = createMockRes();

      Recruiter.findByIdAndUpdate.mockResolvedValue({
        ...mockRecruiter,
        ...updateData
      });

      await controller.updateRecruiter(req, res);

      expect(Recruiter.findByIdAndUpdate).toHaveBeenCalledWith(
        mockRecruiter._id,
        { $set: updateData },
        { new: true, runValidators: true }
      );
      expect(res.json).toHaveBeenCalled();
    });
  });

  describe('Security', () => {
    it('should prevent email updates', async () => {
      const req = {
        params: { id: mockRecruiter._id },
        body: { email: 'new@example.com' }
      };
      const res = createMockRes();

      Recruiter.findByIdAndUpdate.mockResolvedValue(mockRecruiter);

      await controller.updateRecruiter(req, res);

      const updateData = Recruiter.findByIdAndUpdate.mock.calls[0][1];
      expect(updateData.$set.email).toBeUndefined();
    });

    it('should hash password during updates', async () => {
      const req = {
        params: { id: mockRecruiter._id },
        body: { password: 'newPassword123' }
      };
      const res = createMockRes();

      // Mock the bcrypt hash in the service
      Recruiter.findByIdAndUpdate.mockImplementation(async (id, data) => ({
        ...mockRecruiter,
        ...data.$set,
        save: jest.fn()
      }));

      await controller.updateRecruiter(req, res);

      const updateData = Recruiter.findByIdAndUpdate.mock.calls[0][1];
      expect(updateData.$set.password).not.toBe('newPassword123');
      expect(updateData.$set.password).toMatch(/^\$2[aby]\$\d+\$/);
    });
  });
});