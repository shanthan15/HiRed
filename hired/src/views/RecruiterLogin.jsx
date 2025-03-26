import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/recuiter-login.css'; // Make sure to create this CSS module

const RecruiterLogin = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('');
  const navigate = useNavigate();

  const handleCloseAlert = () => {
    setShowAlert(false);
    setAlertMessage('');
    setAlertType('');
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
    setAuthError('');
    setShowAlert(false);
  };

  const validatePassword = (password) => {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/;
    return passwordRegex.test(password);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);

    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BACK_END_API_URL}/api/recruiters/auth/login`, 
        formData
      );

      localStorage.setItem('recruiterToken', response.data.token);
      setAlertType('success');
      setAlertMessage('Login Successful');
      setShowAlert(true);
      navigate('/recruiter');
    } catch (error) {
      console.error('Login failed:', error);
      setAuthError('Login failed. Please check your credentials.');
      setAlertType('error');
      setAlertMessage(error.response?.data?.message || 'Login failed. Please try again.');
      setShowAlert(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="recruiter-wrapper" data-aos="zoom-in">
      <div className="recruiter-login">
        {showAlert && (
          <div className={`alert ${alertType}`}>
            <span>{alertMessage}</span>
            <button onClick={handleCloseAlert}>&times;</button>
          </div>
        )}
        <h2>Recruiter Login</h2>
        <form onSubmit={handleSubmit}>
          {authError && <div className="error">{authError}</div>}
          <div>
            <label>Email:</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
            {errors.email && <div className="error">{errors.email}</div>}
          </div>
          <div className="password-container">
            <label>Password:</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            {errors.password && <div className="error">{errors.password}</div>}
          </div>
          <button
            type="submit"
            className="common-button primary-button"
            disabled={isLoading}
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <div className="google-login">
          <a
            href={`${process.env.REACT_APP_BACK_END_API_URL}/recruiter/auth/google`}
            className="common-button"
            disabled={isLoading}
          >
            {isLoading ? 'Loading...' : 'Continue with Google'}
          </a>
        </div>
        <Link to="/recruiter/forgot-password" className="forgot-password">
          Forgot Password?
        </Link>
        <div className="signup-section">
          <p>Don't have an account?</p>
          <Link to="/recruiter-signup" className="signup-link">
            Signup
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RecruiterLogin;