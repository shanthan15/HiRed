import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import styles from "../styles/Student.module.css";
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth } from "../firebase";
import axios from "axios";
import Alert from "../components/Alert";

const StudentSignup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false); // Indicate API call in progress.
  const [errors, setErrors] = useState({});
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState("");

  const handleCloseAlert = () => {
    setShowAlert(false);
    setAlertMessage("");
    setAlertType("");
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
    setShowAlert(false); // Clear alert on input change
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({}); // Clear any existing client-side errors
    setShowAlert(false); // Clear previous alert.
    setAlertMessage(""); // Reset alert message.
    setAlertType(""); // Reset alert type.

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
      const response = await axios.post("/student-signup", formData);

      // Check the HTTP status code for success.  2xx codes indicate success.
      if (response.status >= 200 && response.status < 300) {
        // Standard success range
        // Success!
        setAlertType("success");
        setAlertMessage(response.data.message || "Sign up successful");
        setShowAlert(true);
        console.log("Signup success:", response.data);

        // Removed localStorage.setItem and token handling, as it's not needed for redirect to login

        setTimeout(() => navigate("/login"), 2000); // Redirect to login after 2 seconds
      } else {
        // Even if the API returns *something*, it might indicate an error via status code
        setAlertType("error");
        setAlertMessage(
          response.data.message || "Signup failed. Please try again."
        ); // Use the API message if available
        setShowAlert(true);
        console.error("Signup failed", response.data);
        setFormData({ ...formData, password: "" }); // Clear the password for security
      }
    } catch (error) {
      // Handle network errors, server errors (5xx), etc.
      console.error("Error during axios call:", error);

      let errorMessage = "An error occurred. Please try again later.";
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        errorMessage =
          error.response.data.message ||
          `Signup failed with status: ${error.response.status}`; // Use API's error message
        console.error("Server responded with error:", error.response.data); //Log the server response
      } else if (error.request) {
        // The request was made but no response was received
        errorMessage = "No response from server. Please check your network.";
        console.error("No response received:", error.request);
      } else {
        // Something happened in setting up the request that triggered an Error
        errorMessage = error.message; // Use generic error message
        console.error("Error setting up the request:", error.message);
      }

      setAlertType("error");
      setAlertMessage(errorMessage);
      setShowAlert(true);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setLoading(true);
    setShowAlert(false); //clear previous alert
    setAlertMessage("");
    setAlertType("");
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const response = await axios.post("/api/google-signup", {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
      });

      if (response.status >= 200 && response.status < 300) {
        setAlertType("success");
        setAlertMessage(
          response.data.message || "Signup Successful using Google"
        );
        setShowAlert(true);
        console.log("Google Signup success:", response.data);
        // Removed localStorage.setItem and token handling

        setTimeout(() => navigate("/login"), 2000); // Redirect to login
      } else {
        setAlertType("error");
        setAlertMessage(
          response.data.message || "Google signup failed. Please try again."
        );
        setShowAlert(true);
        console.log("Google Signup Failed:", response.data);
      }
    } catch (error) {
      console.error("Error during google signup", error);
      let errorMessage =
        "An error occurred during Google signup. Please try again later.";
      if (error.response) {
        errorMessage =
          error.response.data.message ||
          `Google signup failed with status: ${error.response.status}`;
      } else if (error.request) {
        errorMessage =
          "No response from server during Google signup. Please check your network.";
      } else {
        errorMessage = error.message;
      }

      setAlertType("error");
      setAlertMessage(errorMessage);
      setShowAlert(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.container} style={{ maxWidth: '800px' }}>
        <Alert
          message={alertMessage}
          type={alertType}
          onClose={handleCloseAlert}
          show={showAlert}
        />{" "}
        {/*Show prop is essential here*/}
        <h2>Signup</h2>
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
              Password must be at least 6 characters long and contain an
              uppercase letter, a lowercase letter, a number, and a special
              character.
            </div>
            {errors.password && (
              <div className={styles.error}>{errors.password}</div>
            )}
          </div>
          <button
            type="submit"
            className={`${styles["common-button"]} ${styles["primary-button"]}`}
            disabled={loading}
          >
            {loading ? "Signing up..." : "Signup"}
          </button>
        </form>
        <div className={styles["google-login"]}>
          <button
            type="button"
            className={styles["common-button"]}
            onClick={handleGoogleSignup}
            disabled={loading}
          >
            {loading ? "Loading..." : "Continue with Google"}
          </button>
        </div>
        <div className={styles["login-link"]}>
          <p>
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default StudentSignup;
