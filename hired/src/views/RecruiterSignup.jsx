import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/recuiter-login.css'; // Make sure to create this CSS module

const RecruiterSignup = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', company: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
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
    setShowAlert(false);
  };

  const validatePassword = (password) => {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/;
    return passwordRegex.test(password);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setShowAlert(false);
    setAlertMessage('');
    setAlertType('');

    const newErrors = {};

    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email address';
    if (!formData.password) newErrors.password = 'Password is required';
    if (!validatePassword(formData.password)) {
      newErrors.password = 'Password must be at least 6 characters long and contain an uppercase letter, a lowercase letter, a number, and a special character';
    }
    if (!formData.company) newErrors.company = 'Company is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BACK_END_API_URL}/api/recruiters/auth/signup`,
        formData
      );

      if (response.status >= 200 && response.status < 300) {
        localStorage.setItem('recruiterToken', response.data.token);
        setAlertType('success');
        setAlertMessage(response.data.message || 'Sign up successful');
        setShowAlert(true);
        setTimeout(() => navigate('/recruiter'), 2000);
      } else {
        setAlertType('error');
        setAlertMessage(response.data.message || 'Signup failed. Please try again.');
        setShowAlert(true);
        setFormData({ ...formData, password: '' });
      }
    } catch (error) {
      console.error('Signup failed:', error);
      let errorMessage = 'An error occurred. Please try again later.';
      if (error.response) {
        errorMessage = error.response.data.message || `Signup failed with status: ${error.response.status}`;
      }
      setAlertType('error');
      setAlertMessage(errorMessage);
      setShowAlert(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="recruiter-wrapper" data-aos="zoom-in">
      <div className="recruiter-signup">
        {showAlert && (
          <div className={`alert ${alertType}`}>
            <span>{alertMessage}</span>
            <button onClick={handleCloseAlert}>&times;</button>
          </div>
        )}
        <h2>Recruiter Signup</h2>
        <form onSubmit={handleSubmit}>
          <div>
            <label>Name:</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
            {errors.name && <div className="error">{errors.name}</div>}
          </div>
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
            <div className="password-hint">
              Password must be at least 6 characters long and contain an
              uppercase letter, a lowercase letter, a number, and a special
              character.
            </div>
            {errors.password && <div className="error">{errors.password}</div>}
          </div>
          <div>
            <label>Company:</label>
            <input
              type="text"
              name="company"
              value={formData.company}
              onChange={handleChange}
              required
            />
            {errors.company && <div className="error">{errors.company}</div>}
          </div>
          <button
            type="submit"
            className="common-button primary-button"
            disabled={loading}
          >
            {loading ? 'Signing up...' : 'Signup'}
          </button>
        </form>
        <div className="google-login">
          <a
            href={`${process.env.REACT_APP_BACK_END_API_URL}/recruiter/auth/google`}
            className="common-button"
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Continue with Google'}
          </a>
        </div>
        <div className="login-link">
          <p>
            Already have an account? <Link to="/recruiter-login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RecruiterSignup;