import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaDownload } from "react-icons/fa";

const Profile = () => {
  const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL
  const FRONT_END_URI = process.env.REACT_APP_FRONT_END_API_URL
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [university, setUniversity] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isEditable, setIsEditable] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const token = localStorage.getItem('studentAuthToken');
      
      if (!token) {
        setError('No authentication token found. Please log in again.');
        setLoading(false);
        return;
      }

      console.log('Fetching with token:', token); // Debug log

      const response = await axios.get(`${BACK_END_URI}/api/student/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Profile response:', response.data); // Debug log

      const { name, email, university } = response.data;
      setName(name || '');
      setEmail(email || '');
      setUniversity(university || '');
      setLoading(false);
      setError('');
    } catch (error) {
      console.error('Error fetching profile:', error);
      
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error('Error response:', error.response.data);
        setError(`Server Error: ${error.response.data.message || 'Failed to load profile data'}`);
      } else if (error.request) {
        // The request was made but no response was received
        setError('Network Error: Could not connect to the server');
      } else {
        // Something happened in setting up the request that triggered an Error
        setError(`Error: ${error.message}`);
      }
      
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !email || !university) {
      setError('Name, email, and university are required.');
      return;
    }

    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailPattern.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password) {
      const passwordPattern = /^(?=.*[A-Z])(?=.*[\W_]).{8,}$/;
      if (!passwordPattern.test(password)) {
        setError('Password must be at least 8 characters long, contain one uppercase letter and one special character.');
        return;
      }
    }

    const profileData = {
      name,
      email,
      university,
      ...(password && { password })
    };

    try {
      const token = localStorage.getItem('studentAuthToken');
      const response = await axios.put(`${BACK_END_URI}/api/student/profile`, profileData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.status === 200) {
        setMessage('Profile updated successfully!');
        setError('');
        setIsEditable(false);
        setPassword('');
      }
    } catch (error) {
      if (error.response) {
        setError('Server error: ' + (error.response.data.message || 'Please try again.'));
      } else if (error.request) {
        setError('Network error: Unable to reach the server.');
      } else {
        setError('Error: ' + error.message);
      }
      setMessage('');
    }
  };

  const handleEdit = () => {
    setIsEditable(true);
  };

  const handleDownloadResume = () => {
    const token = localStorage.getItem('token');
    const resumeUrl = `${FRONT_END_URI}/download-resume`;
    
    // Using axios for better error handling
    axios({
      url: resumeUrl,
      method: 'GET',
      responseType: 'blob',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }).then((response) => {
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'My_Resume.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    }).catch((error) => {
      setError('Failed to download resume. Please try again later.');
      console.error('Resume download error:', error);
    });
  };

  if (loading) {
    return (
      <div className="container mt-5">
        <div className="alert alert-info">Loading profile data...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="right-content">
        <div className="right-content-header" data-aos="fade-right">
          <div className="container mt-5">
            <div className="row">
              <div className="col-md-6 col-sm-12 col-12 col-lg-6">
                <h2>Profile Page</h2>
              </div>
              <div className="col-md-3 col-sm-12 col-12 col-lg-3"></div>
              <div className="col-md-3 col-sm-12 col-12 col-lg-3 mr-auto download-btn-right">
                <button className="btn btn-success download-btn" onClick={handleDownloadResume}>
                  <FaDownload /> Download Resume
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6 col-12 col-sm-12 col-lg-6">
                  <label htmlFor="name" className="create-resume-label profile-label">
                    Name
                  </label>
                  <input
                    type="text"
                    className="form-control create-resume-input-box"
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={!isEditable}
                  />
                </div>

                <div className="col-md-6 col-12 col-sm-12 col-lg-6">
                  <label htmlFor="email" className="create-resume-label profile-label">
                    Email
                  </label>
                  <input
                    type="email"
                    className="form-control create-resume-input-box"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={!isEditable}
                  />
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 col-12 col-sm-12 col-lg-6">
                  <label htmlFor="university" className="create-resume-label profile-label">
                    University
                  </label>
                  <input
                    type="text"
                    className="form-control create-resume-input-box"
                    id="university"
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    disabled={!isEditable}
                  />
                </div>

                <div className="col-md-6 col-12 col-sm-12 col-lg-6">
                  <label htmlFor="password" className="create-resume-label profile-label">
                    Change Password
                  </label>
                  <input
                    type="password"
                    className="form-control create-resume-input-box"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={!isEditable}
                    placeholder={isEditable ? "Enter new password" : "••••••••"}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary save-btn me-2" disabled={!isEditable}>
                Save Profile
              </button>

              <button type="button" className="btn btn-primary edit-btn" onClick={handleEdit}>
                Edit Profile
              </button>
            </form>

            {/* Display error or success message */}
            {message && <div className="alert mt-3 alert-success">{message}</div>}
            {error && <div className="alert mt-3 alert-danger">{error}</div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
