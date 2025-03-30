import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import styles from "../styles/Student.module.css";
import axios from "axios";
import Alert from "../components/Alert";

const StudentSignup = () => {
  const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    universityId: "", 
  });
  const [universities, setUniversities] = useState([]); 
  const [loading, setLoading] = useState(false);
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
    setShowAlert(false);
  };

  // useEffect hook to fetch university data on component mount
  useEffect(() => {
    const fetchUniversities = async () => {
      try {
        const response = await axios.get(`${BACK_END_URI}/universities`); // Adjust the endpoint to fetch universities
        setUniversities(response.data); // Assuming the API returns an array of university objects
      } catch (error) {
        console.error("Error fetching universities:", error);
        setAlertType("error");
        setAlertMessage("Failed to load universities. Please try again.");
        setShowAlert(true);
      }
    };

    fetchUniversities();
  }, []); // Empty dependency array ensures this runs only once on mount

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setShowAlert(false);
    setAlertMessage("");
    setAlertType("");

    const newErrors = {};

    if (!formData.name) newErrors.name = "Name is required";
    if (!formData.email) newErrors.email = "Email is required";
    if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Invalid email address";
    if (!formData.password) newErrors.password = "Password is required";
    if (!formData.universityId) newErrors.universityId = "University is required"; // Validation for universityId

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post(`${BACK_END_URI}/student/student-signup`, formData);

      if (response.status >= 200 && response.status < 300) {
        setAlertType("success");
        setAlertMessage(response.data.message || "Sign up successful");
        localStorage.setItem("token", response.data.token);
        setShowAlert(true);
        
        localStorage.setItem("studentAuthToken", response.data.token);


        setTimeout(() => navigate("/login"), 2000);
      } else {
        setAlertType("error");
        setAlertMessage(
          response.data.message || "Signup failed. Please try again."
        );
        setShowAlert(true);
        console.error("Signup failed", response.data);
        setFormData({ ...formData, password: "" });
      }
    } catch (error) {
      console.error("Error during axios call:", error);

      let errorMessage = "An error occurred. Please try again later.";
      if (error.response) {
        errorMessage =
          error.response.data.message ||
          `Signup failed with status: ${error.response.status}`;
        console.error("Server responded with error:", error.response.data);
      } else if (error.request) {
        errorMessage = "No response from server. Please check your network.";
        console.error("No response received:", error.request);
      } else {
        errorMessage = error.message;
        console.error("Error setting up the request:", error.message);
      }

      setAlertType("error");
      setAlertMessage(errorMessage);
      setShowAlert(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.wrapper} data-aos="zoom-in">
      <div className={styles.student_signup} style={{ maxWidth: '800px' }}>
        <Alert
          message={alertMessage}
          type={alertType}
          onClose={handleCloseAlert}
          show={showAlert}
        />
        <h2 className="student-h2">Signup</h2>
        <form onSubmit={handleSubmit}>
          <div>
            <label className="student-label">Name:</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="student-input"
              required
            />
            {errors.name && <div className={styles.error}>{errors.name}</div>}
          </div>
          <div>
            <label className="student-label">Email:</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="student-input"
              required
            />
            {errors.email && <div className={styles.error}>{errors.email}</div>}
          </div>

          {/* University Dropdown */}
          <div>
            <label className="student-label">University:</label>
            <select
              name="universityId"
              value={formData.universityId}
              onChange={handleChange}
              className="student-input"
              required
            >
              <option value="">Select a University</option>
              {universities.map((university) => (
                <option key={university.id} value={university.id}>
                  {university.name}
                </option>
              ))}
            </select>
            {errors.universityId && (
              <div className={styles.error}>{errors.universityId}</div>
            )}
          </div>

          <div className={styles["password-container"]}>
            <label className="student-label">Password:</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="student-input"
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
            style={{
              marginTop:"20px",
              background:"#36B6FF"
            }}
          >
            {loading ? "Signing up..." : "Signup"}
          </button>
        </form>
        <div className={styles["google-login"]}>
          <a href={`${BACK_END_URI}/student/auth/google`}
            className={styles["common-button"]}
            // onClick={handleGoogleSignup}
            disabled={loading}
          >
            {loading ? "Loading..." : "Continue with Google"}
          </a>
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
