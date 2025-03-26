// tests/AdminRoute.test.js
import request from 'supertest';
import express from 'express';
import bodyParser from 'body-parser';
import AdminController from '../controllers/admin/AdminController.js';
import AdminModel from '../models/Admin.js';
import { jest } from '@jest/globals';

// mock the admin
jest.mock('../models/Admin.js');

const app = express();
app.use(bodyParser.json());
app.use(express.json());

// Route setup
app.post('/admin/admin-login', AdminController.Login);

describe('Admin Login API', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return a success message and token for valid credentials', async () => {
    const adminData = { email: 'admin@example.com', password: 'password123' };
    
    // Mock the findOne method to return a valid admin object
    AdminModel.findOne.mockResolvedValue(adminData);

    const res = await request(app)
      .post('/admin/admin-login')
      .send({ email: 'admin@example.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Login successful');
    expect(res.body.token).toBeDefined();
  });

  it('should return a 401 error for invalid email', async () => {
    // Mock the findOne method to return null (user not found)
    AdminModel.findOne.mockResolvedValue(null);

    const res = await request(app)
      .post('/admin/admin-login')
      .send({ email: 'invalid@example.com', password: 'password123' });

    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid username or password');
  });

  it('should return a 401 error for incorrect password', async () => {
    const adminData = { email: 'admin@example.com', password: 'correct_password' };

    // Mock the findOne method to return a valid admin object
    AdminModel.findOne.mockResolvedValue(adminData);

    const res = await request(app)
      .post('/admin/admin-login')
      .send({ email: 'admin@example.com', password: 'wrong_password' });

    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid username or password');
  });

  it('should return a 500 error on server issues', async () => {
    // Mock the findOne method to throw an error
    AdminModel.findOne.mockRejectedValue(new Error('Database error'));

    const res = await request(app)
      .post('/admin/admin-login')
      .send({ email: 'admin@example.com', password: 'password123' });

    expect(res.status).toBe(500);
    expect(res.body.message).toBe('Internal server error');
  });
});
