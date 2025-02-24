import React, { useState } from 'react';
import axios from 'axios';
import { FaDownload } from "react-icons/fa";


const Profile = () => {
  const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL
  const [name, setName] = useState('Retrieve from the database and show here');
  const [email, setEmail] = useState('Retrieve from the database and show here');
  const [password, setPassword] = useState('');
  const [university, setUniversity] = useState('Retrieve from the database and show here');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isEditable, setIsEditable] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic client-side validation
    if (!name || !email || !password || !university) {
      setError('All fields are required.');
      return;
    }

    // Email format validation
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailPattern.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    // Password format validation: at least 8 characters, one uppercase, one special character
    const passwordPattern = /^(?=.*[A-Z])(?=.*[\W_]).{8,}$/;
    if (!passwordPattern.test(password)) {
      setError('Password must be at least 8 characters long, contain one uppercase letter and one special character.');
      return;
    }

    const profileData = {
      name,
      email,
      password,
      university
    };

    try {
      const response = await axios.post(`${BACK_END_URI}/profile`, profileData);

      // Check if the response is successful
      if (response.status === 200) {
        setMessage('Profile updated successfully!');
        setError(''); // Clear any previous errors
      } else {
        setMessage('');
        setError('Failed to update profile. Please try again.');
      }
    } catch (error) {
      // Handle network or server errors
      if (error.response) {
        setError('Server error: ' + (error.response.data.message || 'Please try again.'));
      } else if (error.request) {
        setError('Network error: Unable to reach the server.');
      } else {
        setError('Error: ' + error.message);
      }

      setMessage(''); // Clear success message if there's an error
    }
  };

  const handleEdit = () => {
    setIsEditable(true);
  };

  const handleDownloadResume = () => {
    // Replace with actual file URL from your server
    const resumeUrl = `${BACK_END_URI}/download-resume`;
    const link = document.createElement('a');
    link.href = resumeUrl;
    link.download = 'My_Resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div>
      <div className="right-content">
        <div className="right-content-header" data-aos="fade-right">
          <div className="container mt-5">
            <div className='row'>
                <div className='col-md-6 col-sm-12 col-12 col-lg-6'>
                <h2>Profile Page</h2>
                </div>

                <div className='col-md-3 col-sm-12 col-12 col-lg-3'>
                    
                    </div>
                <div className='col-md-3 col-sm-12 col-12 col-lg-3 mr-auto download-btn-right'>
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
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary save-btn" disabled={!isEditable}>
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
