import React, { useState } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import styles from "../styles/Student.module.css";
import axios from 'axios'; // Import axios
import Alert from "../components/Alert"; // Import the Alert component

const StudentResetPassword = () => {
    const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL
    const [formData, setFormData] = useState({
        password: "",
        confirmPassword: "",
    });
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [showAlert, setShowAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [alertType, setAlertType] = useState("");
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");


     const handleCloseAlert = () => {
        setShowAlert(false);
        setAlertMessage("");
        setAlertType("");
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: "" });
        setMessage("");
        setShowAlert(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const newErrors = {};

        if (!formData.password) newErrors.password = "Password is required";
        if (formData.password.length < 6)
            newErrors.password = "Password must be at least 6 characters";
        if (!formData.confirmPassword)
            newErrors.confirmPassword = "Please confirm your password";
        if (formData.password !== formData.confirmPassword)
            newErrors.confirmPassword = "Passwords do not match";

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }
        setLoading(true);
        try {

              const response = await axios.post(`${BACK_END_URI}/student-pwd-reset/reset-password`, {
                  token,
                  newPassword: formData.password,
              });

              if (response.data.success) {
                setAlertType("success");
                setAlertMessage("Your password has been successfully reset. Redirecting to login page...");
                setShowAlert(true);
            
                // ✅ Redirect to login page after 3 seconds
                setTimeout(() => {
                    navigate("/login");
                }, 3000);
            } else {
                 setErrors(
                   response.data.errors || {
                        nonFieldError: response.data.message || "Failed to reset password. Please try again later.",
                    }
                );
                  setAlertType("error");
                setAlertMessage(
                    response.data.message || "Failed to reset password. Please try again later."
                );
                setShowAlert(true);
            }
        } catch (error) {
             setErrors({ nonFieldError: error.response?.data?.message || 'An error occurred while resetting password. Please try again later.' });
             setAlertType("error");
              setAlertMessage(error.response?.data?.message || "An error occurred while resetting password. Please try again later.");
            setShowAlert(true);
            console.error('Error during axios call:', error);
        } finally {
             setLoading(false);
        }
    };



    return (
        <div className={styles.container} data-aos="zoom-in">
            <div className="row" style={{marginTop:"10%", textAlign:"center"}}>
                <div className="col-md-4 col-12 col-sm-12 col-lg-4">

                </div>
                <div className="col-md-4 col-12 col-sm-12 col-lg-4">
                <h2 className="student-h2">Reset Password</h2>
             <Alert message={alertMessage} type={alertType} onClose={handleCloseAlert} />
            <form onSubmit={handleSubmit}>
                <div className={styles["password-container"]}>
                    <label className="student-label">New Password:</label>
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
                    {errors.password && <div className={styles.error}>{errors.password}</div>}
                </div>
                <div>
                    <label>Confirm Password:</label>
                    <input
                        type="password"
                        name="confirmPassword"
                        className="student-input"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                    />
                    {errors.confirmPassword && (
                        <div className={styles.error}>{errors.confirmPassword}</div>
                    )}
                </div>
                {errors.nonFieldError && (
                    <div className={styles.error}>{errors.nonFieldError}</div>
                )}
                {message && <div className={styles.success}>{message}</div>}
                 <button type="submit" className={`${styles["common-button"]} ${styles["primary-button"]}`} disabled={loading}>
                    {loading ? "Loading..." : "Reset Password"}
                </button>
            </form>
                </div>
                <div className="col-md-4 col-12 col-sm-12 col-lg-4">
                    
                </div>
            </div>
           
        </div>
    );
};

export default StudentResetPassword;