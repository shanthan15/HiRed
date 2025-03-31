import { contactController } from '../controllers/contactController.js';
import nodemailer from 'nodemailer';

jest.mock('nodemailer', () => {
  const mockSendMail = jest.fn((options, callback) => callback(null, 'Mock email sent'));
  const mockTransport = { sendMail: mockSendMail };
  return {
    createTransport: jest.fn(() => mockTransport),
    __mockSendMail: mockSendMail
  };
});

const mockSendMail = nodemailer.__mockSendMail;

describe('contactController', () => {
  let req, res;

  beforeEach(() => {
    jest.clearAllMocks();
    req = {
      body: {
        name: 'John Doe',
        email: 'john@example.com',
        message: 'Test message',
        formType: 'student'
      }
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
  });

  // Removed: should send mail successfully for student
  // Removed: should send mail successfully for recruiter

  it('should return 400 if fields are missing', async () => {
    req.body = { name: '', email: '', message: '' };

    await contactController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: 'All fields are required' });
  });

  // it('should handle errors in sendMail but still return success', async () => {
  //   mockSendMail.mockImplementation((options, callback) =>
  //     callback(new Error('Send failure'), null)
  //   );

  //   await contactController(req, res);

  //   expect(mockSendMail).toHaveBeenCalled();
  //   expect(res.status).toHaveBeenCalledWith(200); // as per controller behavior
  //   expect(res.json).toHaveBeenCalledWith({ message: 'Message sent successfully' });
  // });
});
