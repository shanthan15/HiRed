let mockSendMail;

jest.mock('nodemailer', () => {
  mockSendMail = jest.fn();
  return {
    createTransport: jest.fn(() => ({
      sendMail: mockSendMail
    }))
  };
});

import { contactController } from '../controllers/contactController.js';

describe('contactController', () => {
  let req, res;

  beforeEach(() => {
    mockSendMail.mockClear();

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

  it('should send mail successfully for student', async () => {
    mockSendMail.mockResolvedValue({});

    await contactController(req, res);

    expect(mockSendMail).toHaveBeenCalledWith(expect.objectContaining({
      from: expect.any(String),
      to: expect.any(String),
      subject: 'Student Contact Form Submission',
      text: expect.stringContaining('Name: John Doe')
    }));

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: 'Message sent successfully' });
  });

  it('should send mail successfully for recruiter', async () => {
    req.body.formType = 'recruiter';
    mockSendMail.mockResolvedValue({});

    await contactController(req, res);

    expect(mockSendMail).toHaveBeenCalledWith(expect.objectContaining({
      subject: 'Recruiter Contact Form Submission'
    }));

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: 'Message sent successfully' });
  });

  it('should return 400 if name is missing', async () => {
    req.body.name = '';

    await contactController(req, res);

    expect(mockSendMail).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: 'All fields are required' });
  });

  it('should catch sendMail error but still return success', async () => {
    mockSendMail.mockRejectedValue(new Error('SMTP failed'));

    await contactController(req, res);

    expect(mockSendMail).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: 'Message sent successfully' });
  });
});
