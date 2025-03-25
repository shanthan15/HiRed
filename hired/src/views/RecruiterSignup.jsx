// views/RecruiterSignup.jsx
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const RecruiterSignup = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', company: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${process.env.REACT_APP_BACK_END_API_URL}/api/recruiters/auth/signup`, formData);
      localStorage.setItem('recruiterToken', response.data.token);
      navigate(`/recruiter`);
    } catch (error) {
      console.error('Signup failed:', error);
    }
  };

  return (
    <div>
      <h2>Recruiter Signup</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Name"
          value={formData.name}
          onChange={e => setFormData({...formData, name: e.target.value})}
        />
        <input
          type="email"
          placeholder="Email"
          value={formData.email}
          onChange={e => setFormData({...formData, email: e.target.value})}
        />
        <input
          type="password"
          placeholder="Password"
          value={formData.password}
          onChange={e => setFormData({...formData, password: e.target.value})}
        />
        <input
          type="text"
          placeholder="Company"
          value={formData.company}
          onChange={e => setFormData({...formData, company: e.target.value})}
        />
        <button type="submit">Sign Up</button>
      </form>
    </div>
  );
};

export default RecruiterSignup;