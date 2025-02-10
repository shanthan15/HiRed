import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Univloginsignup = () => {
  const [showModal, setShowModal] = useState(false);
  const [email, setEmail] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  const [name, setName] = useState("");
  const [emailError, setEmailError] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [signInEmail, setSignInEmail] = useState("");
  const [signInPassword, setSignInPassword] = useState("");
  const [signInEmailError, setSignInEmailError] = useState("");
  const [signInPasswordError, setSignInPasswordError] = useState("");

  const [isRegisterActive, setIsRegisterActive] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const navigate = useNavigate();

  const handleForgotPassword = () => {
    setShowModal(true);
  };
  const handleStudentLogin = () => {
    navigate("/login");
  };

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  };

  const validatePassword = (password) => {
    return password.length >= 6; // Minimum length for login
  };

  const validateRegisterPassword = (password) => {
    const re =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return re.test(password);
  };

  const sendRecoveryCode = () => {
    if (validateEmail(resetEmail)) {
      axios.post("http://localhost:3001/university-reset-password", {email: resetEmail})
      .then((response) => {
        alert(`A recovery code has been sent to ${resetEmail}. Check your inbox.`);
        setShowModal(false);
        setResetEmail("");
        setEmailError("");
      })
      .catch((error) => {
        if(error.response && error.response.status === 404){
          setEmailError("The email ID is not registerd with us.");
        } else {
          setEmailError("Something went wrong. Please try again later.");
        }
      });
    } else {
      setEmailError("Please enter a valid email.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let valid = true;

    if (!validateEmail(email)) {
      setEmailError("Please enter a valid email.");
      valid = false;
    } else {
      setEmailError("");
    }

    if (!validateRegisterPassword(password)) {
      setPasswordError(
        "Password must be at least 8 characters long, contain one uppercase letter, one lowercase letter, one number, and one special character."
      );
      valid = false;
    } else {
      setPasswordError("");
    }

    if (!valid) {
      return; // Stop the function if validation fails
    }

    try {
      const response = await axios.post(
        "http://localhost:3001/university-signup",
        {
          name,
          email,
          password,
        }
      );

      console.log(response.data); // Log the response from the server

      setShowSuccessModal(true); // Show success modal
      setIsRegisterActive(false); // Switch to sign-in panel
      setSignInEmail(email); //Pre-populate sign-in email

      setTimeout(() => {
        setShowSuccessModal(false);
      }, 2000);
    } catch (error) {
      console.error("Signup error:", error);
      if (error.response) {
        console.error("Signup error data:", error.response.data);
      }
    }
  };

  const handleSignInSubmit = async (e) => {
    e.preventDefault();
    let validate = true;

    if (!validateEmail(signInEmail)) {
      setSignInEmailError("Please enter a valid email.");
      validate = false;
    } else {
      setSignInEmailError("");
    }

    if (!validatePassword(signInPassword)) {
      setSignInPasswordError("Password must be at least 6 characters long");
      validate = false;
    } else {
      setSignInPasswordError("");
    }

    if (!validate) {
      return;
    }

    try {
      // Check if email exists first
      const emailCheckResponse = await axios.post("http://localhost:3001/check-email", {
        email: signInEmail,
      });
    
      if (emailCheckResponse.data.exists) {
        // Email exists, proceed with login
        try {
          const response = await axios.post(
            "http://localhost:3001/university-login",
            {
              email: signInEmail,
              password: signInPassword,
            }
          );
          console.log(response.data); // Log the entire response data
    
          const token = response.data.token;
    
          if (token) {
            localStorage.setItem("token", token);
    
            navigate("/dashboard");
          } else {
            console.error("No token received after login.");
            // Optionally, set an error state to display to the user.
            setSignInPasswordError("Login failed. No token received.");
          }
        } catch (loginError) {
          console.error("Signin error:", loginError);
          if (loginError.response) {
            console.error("Signin error data:", loginError.response.data);
            setSignInPasswordError(loginError.response.data.message || "Login failed.");
          } else {
            setSignInPasswordError("Network error. Please try again.");
          }
        }
      } else {
        setSignInEmailError("Email does not exist.");
      }
    } catch (emailCheckError) {
      console.error("Email check error:", emailCheckError);
      setSignInEmailError("Error checking email. Please try again.");
    }
    };

  const handleResize = () => {
    const content = document.getElementById("content");
    if (window.innerWidth <= 768) {
      content.classList.add("mobile-view");
    } else {
      content.classList.remove("mobile-view");
    }
  };

  useEffect(() => {
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="login-page d-flex justify-content-center align-items-center flex-column">
      <div className="login-container">
        <div
          className={`content d-flex justify-content-center shadow-lg ${
            isRegisterActive ? "active" : ""
          }`}
          id="content"
        >
          <div className="col-md-6 left-box">
            <form onSubmit={handleSubmit}>
              <div className="header-text">
                <h1 style={{ fontWeight: "bold", fontSize: 30 }}>
                  Create Account for University
                </h1>
              </div>
              <div className="input-group">
                <input
                  type="text"
                  placeholder="Name"
                  className="form-control form-control-lg bg-light fs-6 border border-gray-300"
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="input-group">
                <input
                  type="email"
                  placeholder="Email"
                  name="email"
                  className="form-control form-control-lg bg-light fs-6 border border-gray-300"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="px-3">
                {emailError && (
                  <small
                    className="text-danger d-block mt-1"
                    style={{ fontSize: "0.875rem" }}
                  >
                    {emailError}
                  </small>
                )}
              </div>
              <div className="input-group">
                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  className="form-control form-control-lg bg-light fs-6 border border-gray-300"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                {passwordError && (
                  <small
                    className="text-danger d-block mt-1"
                    style={{ fontSize: "0.875rem" }}
                  >
                    {passwordError}
                  </small>
                )}
              </div>
              <div className="input-group">
                <button className="btn border-white-500  fs-6 submit-btn">
                  Submit
                </button>
              </div>
              <div className="input-group">
                <div
                  className="btn google-btn fs-6 border-red-500 d-flex align-items-center justify-content-center"
                  type="button"
                  style={{
                    backgroundColor: "white",
                    color: "black",
                    cursor: "pointer",
                    transition: "transform 0.2s",
                  }}
                  onClick={() =>
                    (window.location.href = "http://localhost:3001/auth/google")
                  }
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.transform = "scale(1.05)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.transform = "scale(1)")
                  }
                >
                  <span className="google-icon me-2"></span> Continue with
                  Google
                </div>
              </div>
            </form>
          </div>

          <div className="right-box">
            <form onSubmit={handleSignInSubmit}>
              <div className="header-text">
                <h1 style={{ fontWeight: "bold", fontSize: 30 }}>Sign In</h1>
              </div>
              <div className="input-group">
                <input
                  type="email"
                  placeholder="Email"
                  className="form-control border border-gray-300"
                  value={signInEmail}
                  onChange={(e) => setSignInEmail(e.target.value)}
                />
              </div>
              <div className="px-3">
                {signInEmailError && (
                  <small
                    className="text-danger d-block mt-1"
                    style={{ fontSize: "0.875rem" }}
                  >
                    {signInEmailError}
                  </small>
                )}
              </div>
              <div className="input-group">
                <input
                  type="password"
                  placeholder="Password"
                  className="form-control border border-gray-300"
                  value={signInPassword}
                  onChange={(e) => setSignInPassword(e.target.value)}
                />
                {signInPasswordError && (
                  <small
                    className="text-danger d-block mt-1"
                    style={{ fontSize: "0.875rem" }}
                  >
                    {signInPasswordError}
                  </small>
                )}
              </div>
              <div className="input-group d-flex align-items-center">
                <div className="form-check me-2">
                  <input type="checkbox" className="form-check-input" />
                </div>
                <label
                  htmlFor="formcheck"
                  className="form-check-label text-secondary"
                >
                  <small>Remember Me</small>
                </label>
              </div>
              <div className="forgot">
                <small>
                  <a
                    className="text-danger"
                    onClick={handleForgotPassword}
                    style={{ cursor: "pointer" }}
                  >
                    Forgot Password?
                  </a>
                </small>
              </div>
              <div className="input-group">
                <button className="btn border-red-500 fs-6 submit-btn text">
                  Submit
                </button>
              </div>
              <div className="input-group">
                <div
                  className="btn google-btn fs-6 border-red-500 d-flex align-items-center justify-content-center"
                  type="button"
                  style={{
                    backgroundColor: "white",
                    color: "black",
                    cursor: "pointer",
                    transition: "transform 0.2s",
                  }}
                  onClick={() =>
                    (window.location.href = "http://localhost:3001/auth/google")
                  }
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.transform = "scale(1.05)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.transform = "scale(1)")
                  }
                >
                  <span className="google-icon me-2"></span> Continue with
                  Google
                </div>
              </div>
            </form>
          </div>

          <div className="switch-content">
            <div className="switch">
              <div className="switch-panel switch-left">
                <h1>Hello, Again</h1>
                <p>We are happy to see you back</p>
                <button
                  className="btn border-red-500"
                  id="login"
                  onClick={() => setIsRegisterActive(false)}
                  style={{ backgroundColor: "white", color: "black" }}
                >
                  Login
                </button>
              </div>
              <div className="switch-panel switch-right">
                <h1>Welcome</h1>
                <p>Join HireED</p>
                <button
                  className="btn border-red-500"
                  id="register"
                  onClick={() => setIsRegisterActive(true)}
                  style={{ backgroundColor: "white", color: "black" }}
                >
                  Register
                </button>
              </div>
            </div>
          </div>

          {showModal && (
            <div className="modal-overlay">
              <div className="modal-content flex justify-content-center align-items-center">
                <div>
                  <h2>Reset Password</h2>
                </div>
                <div className="input-group ">
                  {" "}
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="form-control border border-gray-300"
                  />
                </div>
                {emailError && (
                  <small
                    className="text-danger "
                    style={{ fontSize: "0.875rem" }}
                  >
                    {emailError}
                  </small>
                )}
                <div>
                  <button
                    className="btn modal-btn border-red-500"
                    onClick={sendRecoveryCode}
                  >
                    Reset Password
                  </button>
                  <button
                    className="btn modal-close border-red-500"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {showSuccessModal && (
            <div className="modal-overlay">
              <div className="modal-content">
                <h2>Success</h2>
                <p>Your account has been created successfully!</p>
                <button
                  className="btn modal-close border-red-500"
                  onClick={() => setShowSuccessModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="student-login py-3 d-flex justify-content-center">
        <button
          className="btn border-red-500 text-white d-flex align-items-center"
          onClick={handleStudentLogin}
          style={{ backgroundColor: "#fe8300", color: "black" }}
        >
          <i className="bi bi-person-badge-fill text-black h4 me-2 mb-0"></i>{" "}
          <p className="mb-0">Login as Student</p>
        </button>
      </div>
    </div>
  );
};

export default Univloginsignup;