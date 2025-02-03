import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../styles/Student.css";
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth } from "../firebase";
import axios from "axios";

const Student_Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
    setAuthError("");
  };

  const validatePassword = (password) => {
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/;
    return passwordRegex.test(password);
  };

  const authenticateUser = async (email, password) => {
    try {
      const response = await axios.post("/api/login", { email, password });

      if (response.data.success) {
        return { success: true, data: response.data };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error("Error during login:", error);
      return {
        success: false,
        message:
          error.response?.data?.message || "Network error. Please try again.",
      };
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const response = await axios.post("/api/google-login", {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
      });

      if (response.data.success) {
        console.log("Google Login success:", response.data);
        if (response.data.token) {
          localStorage.setItem("token", response.data.token);
        }
        navigate("/dashboard");
      } else {
        setAuthError(
          response.data.message || "Google login failed. Please try again."
        );
        console.log("Google login failed:", response.data);
      }
    } catch (error) {
      setAuthError(
        error.response?.data?.message ||
          "An error occurred while logging in with Google. Please try again later."
      );
      console.error("Error during google login", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Invalid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (!validatePassword(formData.password)) {
      newErrors.password =
        "Password must be at least 6 characters long and contain an uppercase letter, a lowercase letter, a number, and a special character";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);

    const authResult = await authenticateUser(formData.email, formData.password);
    if (authResult.success) {
      console.log("Login Successful:", authResult.data);
      if (authResult.data.token) {
        localStorage.setItem("token", authResult.data.token);
      }
      navigate("/dashboard");
    } else {
      setAuthError(authResult.message);
    }
    setIsLoading(false);
  };

  return (
    <div className="container">
      <h2>Login</h2>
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
          <div className="password-hint">
            Password must be at least 6 characters long and contain an uppercase
            letter, a lowercase letter, a number, and a special character.
          </div>
          {errors.password && <div className="error">{errors.password}</div>}
        </div>

        <button type="submit" disabled={isLoading}>
          {isLoading ? "Logging in..." : "Login"}
        </button>
      </form>
      <div className="google-login">
        <button type="button" onClick={handleGoogleLogin} disabled={isLoading}>
          {isLoading ? "Loading..." : "Continue with Google"}
        </button>
      </div>
      <Link to="/forget-password" className="forgot-password">
        Forgot Password?
      </Link>
      <br></br>

      <div className="signup-section">
          <p>Don't have an account?</p>
            <Link to="/signup" className="signup-link">
                Signup
             </Link>
       </div>

    </div>
  );
};

export default Student_Login;