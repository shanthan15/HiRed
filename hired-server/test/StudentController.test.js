import request from 'supertest';
import express from 'express';
import bodyParser from 'body-parser';
import StudentController from '../controllers/admin/StudentController.js';
import StudentModel from '../models/Students.js';
import { jest } from '@jest/globals';

// Mock the Student model
jest.mock('../models/Students.js');

const app = express();
app.use(bodyParser.json());
app.use(express.json());

// Mock routes
app.get('/admin/list-students', StudentController.ListStudents);
app.put('/admin/students/:id', StudentController.UpdateStudents);
app.delete('/admin/students/:id', StudentController.DeleteStudents);

describe('StudentController', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /admin/list-students', () => {
    it('should return a list of students', async () => {
      const students = [
        { _id: '1', name: 'John Doe', email: 'john@example.com' },
        { _id: '2', name: 'Jane Doe', email: 'jane@example.com' },
      ];

      StudentModel.find.mockResolvedValue(students);

      const res = await request(app).get('/admin/list-students');

      expect(res.status).toBe(200);
      expect(res.body).toEqual(students);
    });

    it('should return an empty array if no students exist', async () => {
      StudentModel.find.mockResolvedValue([]);

      const res = await request(app).get('/admin/list-students');

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('should return a 500 error if fetching students fails', async () => {
      StudentModel.find.mockRejectedValue(new Error('Database error'));

      const res = await request(app).get('/admin/list-students');

      expect(res.status).toBe(500);
      expect(res.body).toEqual({ message: 'Error fetching students' });
    });
  });

  describe('PUT /admin/students/:id', () => {
    it('should update a student successfully', async () => {
      const updatedStudent = {
        _id: '1',
        name: 'Updated Student',
        email: 'updated@student.com',
      };

      StudentModel.findByIdAndUpdate.mockResolvedValue(updatedStudent);

      const res = await request(app)
        .put('/admin/students/1')
        .send({ name: 'Updated Student', email: 'updated@student.com' });

      expect(res.status).toBe(200);
      expect(res.body).toEqual(updatedStudent);
    });

    it('should return 404 if the student is not found', async () => {
      StudentModel.findByIdAndUpdate.mockResolvedValue(null);

      const res = await request(app)
        .put('/admin/students/1')
        .send({ name: 'Updated Student', email: 'updated@student.com' });

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ message: 'Student not found' });
    });

    it('should return a 400 error if request body is missing fields', async () => {
      const res = await request(app)
        .put('/admin/students/1')
        .send({ name: 'Updated Student' }); // Missing email

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: 'Invalid request body' });
    });

    it('should return a 500 error if updating the student fails', async () => {
      StudentModel.findByIdAndUpdate.mockRejectedValue(new Error('Database error'));

      const res = await request(app)
        .put('/admin/students/1')
        .send({ name: 'Updated Student', email: 'updated@student.com' });

      expect(res.status).toBe(500);
      expect(res.body).toEqual({ message: 'Error updating student' });
    });
  });

  describe('DELETE /admin/students/:id', () => {
    it('should delete a student successfully', async () => {
      const deletedStudent = { _id: '1', name: 'Test Student', email: 'test@student.com' };

      StudentModel.findByIdAndDelete.mockResolvedValue(deletedStudent);

      const res = await request(app).delete('/admin/students/1');

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ message: 'Student deleted successfully' });
    });

    it('should return 404 if the student is not found', async () => {
      StudentModel.findByIdAndDelete.mockResolvedValue(null);

      const res = await request(app).delete('/admin/students/1');

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ message: 'Student not found' });
    });

    it('should return a 500 error if deleting the student fails', async () => {
      StudentModel.findByIdAndDelete.mockRejectedValue(new Error('Database error'));

      const res = await request(app).delete('/admin/students/1');

      expect(res.status).toBe(500);
      expect(res.body).toEqual({ message: 'Error deleting student' });
    });
  });
});
