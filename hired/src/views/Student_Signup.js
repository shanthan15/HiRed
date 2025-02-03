import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../styles/Student.css";
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth } from "../firebase";
import axios from "axios"; // Import axios


const Student_Signup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [apiResponse, setApiResponse] = useState("");
  const [apiError, setApiError] = useState("");
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
    setApiResponse("");
    setApiError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setApiResponse("");
    setApiError("");
    const newErrors = {};

    if (!formData.name) newErrors.name = "Name is required";
    if (!formData.email) newErrors.email = "Email is required";
    if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Invalid email address";
    if (!formData.password) newErrors.password = "Password is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      return;
    }

    try {
          const response = await axios.post("/api/signup", formData);
      if (response.data.success) {
        setApiResponse(response.data.message || "Sign up successful");
        console.log("Signup success:", response.data);
         if(response.data.token){
              localStorage.setItem("token", response.data.token)
            }
        setTimeout(() => navigate("/dashboard"), 2000);
      } else {
          setApiError(response.data.message || "Signup failed, please try again");
        console.error("Signup failed", response.data);
         setFormData({ ...formData, password: "" });
      }
    } catch (error) {
       setApiError(error.response?.data?.message || "An error occured while signing up. Please try again later");
      console.error("Error during axios call:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const response = await axios.post("/api/google-signup", {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
          });
      if (response.data.success) {
        setApiResponse(response.data.message || "Signup Successful using Google");
        console.log("Google Signup success:", response.data);
         if(response.data.token){
            localStorage.setItem("token",response.data.token)
        }
        setTimeout(() => navigate("/dashboard"), 2000);
      } else {
           setApiError(response.data.message || "Google signup failed. Please try again.");
        console.log("Google Signup Failed:", response.data);
      }
    } catch (error) {
      setApiError(
         error.response?.data?.message || "An error occured while signing up using google. Please try again later"
      );
      console.error("Error during google signup", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h2>Signup</h2>
      {apiResponse && <div className="success">{apiResponse}</div>}
      {apiError && <div className="error">{apiError}</div>}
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
            Password must be at least 6 characters long and contain an uppercase
            letter, a lowercase letter, a number, and a special character.
          </div>
          {errors.password && <div className="error">{errors.password}</div>}
        </div>
        <button type="submit" disabled={loading}>
          {loading ? "Signing up..." : "Signup"}
        </button>
      </form>
      <div className="google-signup">
        <button type="button" onClick={handleGoogleSignup} disabled={loading}>
          {loading ? "Loading..." : "Continue with Google"}
        </button>
      </div>
      <div className="login-link">
        <p>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Student_Signup;