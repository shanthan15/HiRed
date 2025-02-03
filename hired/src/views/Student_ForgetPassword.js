import React, { useState } from 'react';
import "../styles/Student.css";
import axios from 'axios'; // Import axios

const Student_ForgetPassword = () => {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [showAlert, setShowAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState('');
    const [alertType, setAlertType] = useState('');

    const handleChange = (e) => {
        setEmail(e.target.value);
        setError('');
        setMessage('');
        setShowAlert(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email) {
            setError('Email is required');
            return;
        }
        if (!/\S+@\S+\.\S+/.test(email)) {
            setError('Invalid email address');
            return;
        }

        setLoading(true);
        try {
           const response = await axios.post('/api/forgot-password', { email });
            if (response.data.success) {
              setAlertType('success');
                setAlertMessage('If an account exists with this email address, a password reset link has been sent.');
                setShowAlert(true);
                setEmail('');
            } else {
               setError(response.data.message || 'Failed to send reset email');
                console.error('Error from forget password API:', response.data);
            }
        } catch (error) {
            setError(error.response?.data?.message || 'An error occurred while sending the email. Please try again later.');
            console.error('Error during axios call:', error);
        } finally {
            setLoading(false);
        }
    };
    const Alert = ({ message, type }) => {
      if (!showAlert) return null;
      return (
          <div className={`alert-container ${type}`}>
              <div className="alert-content">
                  <p>{message}</p>
                  <button className="close-button" onClick={() => setShowAlert(false)}>Close</button>
              </div>
          </div>
      );
  };
    return (
        <div className="container">
            <h2>Forgot Password</h2>
            <Alert message={alertMessage} type={alertType} />
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Email:</label>
                    <input
                        type="email"
                        name="email"
                        value={email}
                        onChange={handleChange}
                        required
                    />
                    {error && <div className="error">{error}</div>}
                </div>
                {message && <div className="success">{message}</div>}
                <button type="submit" disabled={loading}>
                    {loading ? 'Loading...' : 'Submit'}
                </button>
            </form>
        </div>
    );
};

export default Student_ForgetPassword;