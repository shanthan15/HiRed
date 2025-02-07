import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import styles from "../styles/Student.module.css";
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth } from "../firebase";
import axios from "axios";
import Alert from "./Alert";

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
  const  [showAlert, setShowAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState('');
    const [alertType, setAlertType] = useState('');

    const handleCloseAlert = () => {
        setShowAlert(false);
        setAlertMessage("");
        setAlertType("");
    };


  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
    setApiResponse("");
    setApiError("");
       setShowAlert(false);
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
      const response = await axios.post("http://localhost:3001/student-signup", formData);
      if (response.data.success) {
          setAlertType("success");
          setAlertMessage(response.data.message || "Sign up successful");
           setShowAlert(true);
        console.log("Signup success:", response.data);
        if (response.data.token) {
          localStorage.setItem("token", response.data.token);
        }
        setTimeout(() => navigate("http://localhost:3001/dashbord"), 2000);
      } else {
          setAlertType("error");
          setAlertMessage(response.data.message || "Signup failed, please try again");
           setShowAlert(true);
        console.error("Signup failed", response.data);
        setFormData({ ...formData, password: "" });
      }
    } catch (error) {
        setAlertType("error");
       setAlertMessage(error.response?.data?.message || "An error occured while signing up. Please try again later");
        setShowAlert(true);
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
        setAlertType("success");
          setAlertMessage(response.data.message || "Signup Successful using Google");
          setShowAlert(true);
        console.log("Google Signup success:", response.data);
        if (response.data.token) {
          localStorage.setItem("token", response.data.token);
        }
        setTimeout(() => navigate("/dashboard"), 2000);
      } else {
          setAlertType("error");
        setAlertMessage(response.data.message || "Google signup failed. Please try again.");
         setShowAlert(true);
        console.log("Google Signup Failed:", response.data);
      }
    } catch (error) {
        setAlertType("error");
      setAlertMessage(
         error.response?.data?.message || "An error occured while signing up using google. Please try again later"
      );
         setShowAlert(true);
      console.error("Error during google signup", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
        <Alert message={alertMessage} type={alertType} onClose={handleCloseAlert} />
      <h2>Signup</h2>
      {apiResponse && <div className={styles.success}>{apiResponse}</div>}
      {apiError && <div className={styles.error}>{apiError}</div>}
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
          {errors.name && <div className={styles.error}>{errors.name}</div>}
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
          {errors.email && <div className={styles.error}>{errors.email}</div>}
        </div>
        <div className={styles["password-container"]}>
          <label>Password:</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
          />
           <div className={styles["password-hint"]}>
            Password must be at least 6 characters long and contain an uppercase
            letter, a lowercase letter, a number, and a special character.
          </div>
          {errors.password && <div className={styles.error}>{errors.password}</div>}
        </div>
        <button type="submit" className={`${styles["common-button"]} ${styles["primary-button"]}`} disabled={loading}>
          {loading ? "Signing up..." : "Signup"}
        </button>
      </form>
      <div className={styles["google-login"]}>
        <button type="button"  className={styles["common-button"]} onClick={handleGoogleSignup} disabled={loading}>
          {loading ? "Loading..." : "Continue with Google"}
        </button>
      </div>
      <div className={styles["login-link"]}>
        <p>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Student_Signup;