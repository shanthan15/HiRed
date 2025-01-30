import React, { useState } from 'react';
import background from '../assets/background.jpg';
import google from '../assets/google.png';

const Univloginsignup = () => {
  const [showModal, setShowModal] = useState(false);
  const [email, setEmail] = useState('');

  function SwitchContent() {
    const content = document.getElementById('content');
    const registerBtn = document.getElementById('register');
    const loginBtn = document.getElementById('login');

    registerBtn.addEventListener('click', () => {
      content.classList.add('active');
    });

    loginBtn.addEventListener('click', () => {
      content.classList.remove('active');
    });
  }

  const handleGoogleLogin = () => {
    alert('Google Login Clicked!');
  };

  const handleForgotPassword = () => {
    setShowModal(true);
  };

  const sendRecoveryCode = () => {
    if (email) {
      alert(`A recovery code has been sent to ${email}. Check your inbox.`);
      setShowModal(false);
      setEmail('');
    } else {
      alert('Please enter a valid email.');
    }
  };

  return (
    <div className='content d-flex justify-content-center shadow-lg' id='content'>
      <div className='col-md-6 left-box'>
        <form>
          <div className='header-text'>
            <h1>Create Account for University</h1>
          </div>
          <div className='input-group'>
            <input type='text' placeholder='Name' className='form-control form-control-lg bg-light fs-6' />
          </div>
          <div className='input-group'>
            <input type='email' placeholder='Email' className='form-control form-control-lg bg-light fs-6' />
          </div>
          <div className='input-group'>
            <input type='password' placeholder='Password' className='form-control form-control-lg bg-light fs-6' />
          </div>
          <div className='input-group'>
            <button className='btn border-white text-white fs-6'>Submit</button>
          </div>
          <div className='input-group'>
            <button className='btn google-btn fs-6' onClick={handleGoogleLogin} type='button'>
              <span className='google-icon'></span> Continue with Google
            </button>
          </div>
        </form>
      </div>

      <div className='right-box'>
        <form>
          <div className='header-text'>
            <h1>Sign In</h1>
          </div>
          <div className='input-group'>
            <input type='email' placeholder='Email' className='form-control' />
          </div>
          <div className='input-group'>
            <input type='password' placeholder='Password' className='form-control' />
          </div>
          <div className='input-group'>
            <div className='form-check'>
              <input type='checkbox' className='form-check-input' />
              <label htmlFor='formcheck' className='form-check-label text-secondary'>
                <small>Remember Me</small>
              </label>
            </div>
          </div>
          <div className='forgot'>
            <small>
              <a href='#' onClick={handleForgotPassword}>Forgot Password?</a>
            </small>
          </div>
          <div className='input-group'>
            <button className='btn border-white text-white fs-6'>Submit</button>
          </div>
          <div className='input-group'>
            <button className='btn google-btn fs-6' onClick={handleGoogleLogin} type='button'>
              <span className='google-icon'></span> Continue with Google
            </button>
          </div>
        </form>
      </div>

      <div className='switch-content'>
        <div className='switch'>
          <div className='switch-panel switch-left'>
            <h1>Hello, Again</h1>
            <p>We are happy to see you back</p>
            <button className='hidden btn' id='login' onClick={SwitchContent}>Login</button>
          </div>
          <div className='switch-panel switch-right'>
            <h1>Welcome</h1>
            <p>Join HireED</p>
            <button className='hidden btn' id='register' onClick={SwitchContent}>Register</button>
          </div>
        </div>
      </div>

      {showModal && (
        <div className='modal-overlay'>
          <div className='modal-content'>
            <h2>Reset Password</h2>
            <input
              type='email'
              placeholder='Enter your email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className='form-control'
            />
            <button className='btn modal-btn' onClick={sendRecoveryCode}>Send Code</button>
            <button className='btn modal-close' onClick={() => setShowModal(false)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Univloginsignup;
