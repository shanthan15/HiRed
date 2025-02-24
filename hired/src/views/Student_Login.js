import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import styles from "../styles/Student.module.css"; // Import the CSS module
import axios from "axios";
import Alert from "../components/Alert"; // Import the Alert component

const StudentLogin = () => {
  const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showAlert, setShowAlert] = useState(false); // Corrected line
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
    setAuthError("");
    setShowAlert(false);
  };

  const validatePassword = (password) => {
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/;
    return passwordRegex.test(password);
  };

  const authenticateUser = async (email, password) => {
    try {
      const response = await axios.post(`${BACK_END_URI}/student-login`, {
        email,
        password,
      });

      console.log("Response Data:", response.data);
      if (response.data.token) {
        console.log(response.data.token);
        localStorage.setItem("studentAuthToken", response.data.token);
        navigate("/student-dashboard");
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

    const authResult = await authenticateUser(
      formData.email,
      formData.password
    );
    if (authResult.success) {
      if (authResult.data.token) {
        console.log(authResult.data.token);
        localStorage.setItem("studentAuthToken", authResult.data.token);
        setAlertType("success");
        setAlertMessage("Login Successful");
        setShowAlert(true);
        navigate("/student-dashboard");
      }
    } else {
      setAuthError(authResult.message);
      setAlertType("error");
      setAlertMessage(authResult.message);
      setShowAlert(true);
    }
    setIsLoading(false);
  };

  return (
    <div className={styles.student_signup} data-aos="zoom-in">
      <Alert
        message={alertMessage}
        type={alertType}
        onClose={handleCloseAlert}
      />
      <h2 className="student-h2">Login</h2>
      <form onSubmit={handleSubmit}>
        {authError && <div className={styles.error}>{authError}</div>}
        <div>
          <label className="student-label">Email:</label>
          <input
            type="email"
            name="email"
            className="student-input"
            value={formData.email}
            onChange={handleChange}
            required
          />
          {errors.email && <div className={styles.error}>{errors.email}</div>}
        </div>
        <div className={styles["password-container"]}>
          <label className="student-label">Password:</label>
          <input
            type="password"
            name="password"
            className="student-input"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <div className={styles["password-hint"]}>
            Password must be at least 6 characters long and contain an uppercase
            letter, a lowercase letter, a number, and a special character.
          </div>
          {errors.password && (
            <div className={styles.error}>{errors.password}</div>
          )}
        </div>

        <button
          type="submit"
          className={`${styles["common-button"]} ${styles["primary-button"]}`}
          style={{
            marginTop: "20px",
            background: "#36B6FF",
          }}
          disabled={isLoading}
        >
          {isLoading ? "Logging in..." : "Login"}
        </button>
      </form>
      <div className={styles["google-login"]}>
        <a
          href={`${BACK_END_URI}/student/auth/google`}
          className={styles["common-button"]}
          disabled={isLoading}
        >
          {isLoading ? "Loading..." : "Continue with Google"}
        </a>
      </div>
      <Link to="/forget-password" className={styles["forgot-password"]}>
        Forgot Password?
      </Link>
      <br></br>

      <div className={styles["signup-section"]}>
        <p>Don't have an account?</p>
        <Link to="/signup" className={styles["signup-link"]}>
          Signup
        </Link>
      </div>
    </div>
  );
};

export default StudentLogin;

