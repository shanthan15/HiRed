import React, { useState } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from 'react-router-dom'; 

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try{
      const response = await axios.post('http://localhost:3001/admin/admin-login', {
        email,
        password
      });

      if (response.status === 200){
       
        localStorage.setItem('adminToken', response.data.token);

        navigate('/admin');
      }
    } catch (error){
      console.log('Login failed:', error);
      alert(error.response?.data?.message || 'An error occurred. Please try again.')
    }
    // Implement actual login logic here
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
      <div className="card shadow-lg p-5 text-center" style={{ width: '400px', borderRadius: '25px', background: 'rgba(255, 255, 255, 0.85)' }}>
        <h2 className="mb-4 fw-bold" style={{ color: '#333', fontFamily: 'Arial, sans-serif' }}>Hello Admin 👋</h2>
        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label htmlFor="username" className="form-label">Email</label>
            <input
              type="text"
              className="form-control rounded-pill px-4 py-2 shadow-sm"
              id="username"
              placeholder="Enter your username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <label htmlFor="password" className="form-label">Password</label>
            <input
              type="password"
              className="form-control rounded-pill px-4 py-2 shadow-sm"
              id="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary w-100 rounded-pill shadow-sm" style={{ fontSize: '18px' }}>Login</button>
        </form>
        <div className="mt-4">
          <a href="#" className="text-decoration-none" style={{ color: '#764ba2' }}>Forgot password?</a>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
