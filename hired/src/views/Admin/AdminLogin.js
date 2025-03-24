import React, { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

const AdminLogin = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    alert(`Login attempted with Username: ${username} and Password: ${password}`);
    // Implement actual login logic here
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
      <div className="card shadow-lg p-5 text-center" style={{ width: '400px', borderRadius: '25px', background: 'rgba(255, 255, 255, 0.85)' }}>
        <h2 className="mb-4 fw-bold" style={{ color: '#333', fontFamily: 'Arial, sans-serif' }}>Sign In</h2>
        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label htmlFor="username" className="form-label">Username</label>
            <input
              type="text"
              className="form-control rounded-pill px-4 py-2 shadow-sm"
              id="username"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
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
