import * as resumeController from '../controllers/resumeUploadController.js';
import ResumeModel from '../models/Resume.js';
import pdfParse from 'pdf-parse';
import fs from 'fs';
import path from 'path';

jest.mock('pdf-parse');
jest.mock('fs');
jest.mock('path');
jest.mock('../models/Resume.js');

describe('Resume Controller', () => {
  const mockRequest = (file, body = {}, user = {}) => ({
    file,
    body,
    user,
    protocol: 'http',
    get: jest.fn().mockReturnValue('localhost:3000')
  });

  const mockResponse = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn()
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('parseResume', () => {
    it('should handle PDF parsing errors', async () => {
      pdfParse.mockRejectedValue(new Error('Invalid PDF'));
      
      await expect(resumeController.parseResume(Buffer.from('bad')))
        .rejects.toThrow('Error parsing resume');
    });
  });

  describe('uploadResume', () => {
    it('should handle file upload and parsing successfully', async () => {
      const mockFile = {
        path: '/uploads/resume.pdf',
        originalname: 'resume.pdf'
      };
      const req = mockRequest(mockFile, {}, { id: 'user123' });
      const res = mockResponse();
      
      fs.readFileSync.mockReturnValue(Buffer.from('sample'));
      pdfParse.mockResolvedValue({ text: 'sample content' });
      path.basename.mockReturnValue('resume.pdf');
      ResumeModel.prototype.save.mockResolvedValue({ _id: 'res123' });

      await resumeController.uploadResume(req, res);

      expect(fs.readFileSync).toHaveBeenCalledWith('/uploads/resume.pdf');
      expect(ResumeModel).toHaveBeenCalledWith(expect.objectContaining({
        studentId: 'user123',
        fileUrl: 'http://localhost:3000/resumes/resume.pdf'
      }));
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        message: 'Resume uploaded successfully'
      }));
    });

    it('should handle missing file upload', async () => {
      const req = mockRequest(null);
      const res = mockResponse();

      await resumeController.uploadResume(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'No file uploaded' });
    });

    it('should clean up files on error', async () => {
      const mockFile = { path: '/uploads/resume.pdf' };
      const req = mockRequest(mockFile);
      const res = mockResponse();
      
      fs.readFileSync.mockImplementation(() => {
        throw new Error('Read error');
      });
      fs.existsSync.mockReturnValue(true);

      await resumeController.uploadResume(req, res);

      expect(fs.unlinkSync).toHaveBeenCalledWith('/uploads/resume.pdf');
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('createResume', () => {
    it('should create manual resume successfully', async () => {
      const mockBody = {
        personalInfo: {
          fullName: 'John Doe',
          email: 'john@example.com'
        },
        education: [],
        experience: [],
        skills: []
      };
      const req = mockRequest(null, mockBody, { id: 'user123' });
      const res = mockResponse();
      ResumeModel.prototype.save.mockResolvedValue({ _id: 'res123' });

      await resumeController.createResume(req, res);

      expect(ResumeModel).toHaveBeenCalledWith(expect.objectContaining({
        studentId: 'user123',
        isUploaded: false
      }));
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        message: 'Resume created successfully'
      }));
    });

    it('should validate required fields', async () => {
      const req = mockRequest(null, { personalInfo: {} });
      const res = mockResponse();

      await resumeController.createResume(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ 
        message: 'Personal information is required' 
      });
    });

    it('should handle database errors', async () => {
      const mockBody = {
        personalInfo: {
          fullName: 'John Doe',
          email: 'john@example.com'
        }
      };
      const req = mockRequest(null, mockBody);
      const res = mockResponse();
      ResumeModel.prototype.save.mockRejectedValue(new Error('DB error'));

      await resumeController.createResume(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        message: 'Error creating resume'
      }));
    });
  });
});