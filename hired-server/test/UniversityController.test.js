import request from 'supertest';
import express from 'express';
import bodyParser from 'body-parser';
import UniversityController from '../controllers/admin/UniversitiesController.js';
import UniversityModel from '../models/University.js';
import { jest } from '@jest/globals';

// Mock the University model
jest.mock('../models/University.js');

const app = express();
app.use(bodyParser.json());
app.use(express.json());

// Mock routes
app.get('/admin/list-universities', UniversityController.ListUniversities);
app.put('/admin/universities/:id', UniversityController.UpdateUniversity);
app.delete('/admin/universities/:id', UniversityController.DeleteUniversity);

describe('UniversitiesController', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /admin/list-universities', () => {
    it('should return a list of universities', async () => {
      const universities = [
        { _id: '1', name: 'Dalhousie University', email: 'info@dal.ca' },
        { _id: '2', name: 'University of Toronto', email: 'contact@utoronto.ca' },
      ];

      UniversityModel.find.mockResolvedValue(universities);

      const res = await request(app).get('/admin/list-universities'); // Use request(app)

      expect(res.status).toBe(200);
      expect(res.body).toEqual(universities);
    });

    it('should return an empty array if no universities exist', async () => {
      UniversityModel.find.mockResolvedValue([]);

      const res = await request(app).get('/admin/list-universities'); // Use request(app)

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('should return a 500 error if fetching universities fails', async () => {
      UniversityModel.find.mockRejectedValue(new Error('Database error'));

      const res = await request(app).get('/admin/list-universities'); // Use request(app)

      expect(res.status).toBe(500);
      expect(res.body).toEqual({ message: 'Error fetching universities' });
    });
  });

  describe('PUT /admin/universities/:id', () => {
    it('should update a university successfully', async () => {
      const updatedUniversity = {
        _id: '1',
        name: 'Updated University',
        email: 'updated@university.com',
      };

      UniversityModel.findByIdAndUpdate.mockResolvedValue(updatedUniversity);

      const res = await request(app)
        .put('/admin/universities/1')
        .send({ name: 'Updated University', email: 'updated@university.com' });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        message: 'University updated successfully',
        updatedUniversity,
      });
    });

    it('should return 404 if the university is not found', async () => {
      UniversityModel.findByIdAndUpdate.mockResolvedValue(null);

      const res = await request(app)
        .put('/admin/universities/1')
        .send({ name: 'Updated University', email: 'updated@university.com' });

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ message: 'University not found' });
    });

    it('should return a 400 error if request body is missing fields', async () => {
      const res = await request(app)
        .put('/admin/universities/1')
        .send({ name: 'Updated University' }); // Missing email

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: 'Invalid request body' });
    });

    it('should return a 500 error if updating the university fails', async () => {
      UniversityModel.findByIdAndUpdate.mockRejectedValue(new Error('Database error'));

      const res = await request(app)
        .put('/admin/universities/1')
        .send({ name: 'Updated University', email: 'updated@university.com' });

      expect(res.status).toBe(500);
      expect(res.body).toEqual({ message: 'Error updating university' });
    });
  });

  describe('DELETE /admin/universities/:id', () => {
    it('should delete a university successfully', async () => {
      const deletedUniversity = { _id: '1', name: 'Test University', email: 'test@university.com' };

      UniversityModel.findByIdAndDelete.mockResolvedValue(deletedUniversity);

      const res = await request(app).delete('/admin/universities/1'); // Use request(app)

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ message: 'University deleted successfully' });
    });

    it('should return 404 if the university is not found', async () => {
      UniversityModel.findByIdAndDelete.mockResolvedValue(null);

      const res = await request(app).delete('/admin/universities/1'); // Use request(app)

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ message: 'University not found' });
    });

    it('should return a 500 error if deleting the university fails', async () => {
      UniversityModel.findByIdAndDelete.mockRejectedValue(new Error('Database error'));

      const res = await request(app).delete('/admin/universities/1'); // Use request(app)

      expect(res.status).toBe(500);
      expect(res.body).toEqual({ message: 'Error deleting university' });
    });
  });
});
