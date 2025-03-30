import jwt from 'jsonwebtoken';
import { googleAuthCallback } from '../controllers/gauthController.js'; // Adjust the import path

jest.mock('jsonwebtoken', () => ({
  sign: jest.fn(() => 'mocked_token'),
}));

describe('googleAuthCallback', () => {
  const OLD_ENV = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...OLD_ENV };
    process.env.SECRET_KEY = 'test_secret';
    process.env.REACT_APP_FRONT_END_API_URL = 'http://frontend';
  });

  afterAll(() => {
    process.env = OLD_ENV;
  });

  it('returns 401 if user is not authenticated', () => {
    const req = { user: null };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    googleAuthCallback(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Google authentication failed',
    });
  });

  it('redirects to student dashboard with token when path includes /student', () => {
    const req = {
      user: { _id: '123', email: 'test@test.com' },
      path: '/auth/google/student/callback',
    };
    const res = { redirect: jest.fn() };

    googleAuthCallback(req, res);

    expect(jwt.sign).toHaveBeenCalledWith(
      { id: '123', email: 'test@test.com' },
      'test_secret',
      { expiresIn: '1h' }
    );
    expect(res.redirect).toHaveBeenCalledWith(
      'http://frontend/student-dashboard?token=mocked_token'
    );
  });

  it('redirects to regular dashboard with token when path does not include /student', () => {
    const req = {
      user: { _id: '123', email: 'test@test.com' },
      path: '/auth/google/callback',
    };
    const res = { redirect: jest.fn() };

    googleAuthCallback(req, res);

    expect(jwt.sign).toHaveBeenCalledWith(
      { id: '123', email: 'test@test.com' },
      'test_secret',
      { expiresIn: '1h' }
    );
    expect(res.redirect).toHaveBeenCalledWith(
      'http://frontend/dashboard?token=mocked_token'
    );
  });
});