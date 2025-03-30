import React, { useState } from 'react';
import styles from "../styles/Student.module.css";
import axios from 'axios'; 
import Alert from "../components/Alert";


const StudentForgetPassword = () => {
    const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [showAlert, setShowAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState('');
    const [alertType, setAlertType] = useState('');

     const handleCloseAlert = () => {
        setShowAlert(false);
        setAlertMessage("");
        setAlertType("");
    };

    const handleChange = (e) => {
        setEmail(e.target.value);
        setError('');
        setMessage('');
           setShowAlert(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email) {
            setError('Email is required');
            return;
        }
        if (!/\S+@\S+\.\S+/.test(email)) {
            setError('Invalid email address');
            return;
        }

        setLoading(true);
        try {
           const response = await axios.post(`${BACK_END_URI}/student-pwd-reset/forget-password`, { email });
            if (response.data.success) {
              setAlertType('success');
                setAlertMessage('If an account exists with this email address, a password reset link has been sent.');
                setShowAlert(true);
                setEmail('');
            } else {
               setError(response.data.message || 'Failed to send reset email');
                setAlertType('error')
                setAlertMessage(response.data.message || "Failed to send reset email");
                 setShowAlert(true);
                console.error('Error from forget password API:', response.data);
            }
        } catch (error) {
            setError(error.response?.data?.message || 'An error occurred while sending the email. Please try again later.');
            setAlertType('error')
            setAlertMessage(error.response?.data?.message || "An error occurred while sending the email. Please try again later.");
             setShowAlert(true);
            console.error('Error during axios call:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container} data-aos="zoom-in">
            <div className='row forget-row' style={{marginTop:"10%"}}>
                <div className='col-md-4 col-sm-12 col-lg-4 col-12'>

                </div>
                <div className='col-md-4 col-sm-12 col-lg-4 col-12'>
                <h2 className='student-h2' style={{
                            textAlign: "center"
                        }}>Forgot Password</h2>
             <Alert message={alertMessage} type={alertType} onClose={handleCloseAlert} />
            <form onSubmit={handleSubmit}>
                <div>
                    <label className='student-label' style={{
                            textAlign: "center"
                        }}>Email:</label>
                    <input
                        type="email"
                        name="email"
                        value={email}
                        className='student-input'
                       
                        onChange={handleChange}
                        required
                    />
                    {error && <div className={styles.error}>{error}</div>}
                </div>
                {message && <div className={styles.success}>{message}</div>}
                <button type="submit" className={`${styles["common-button"]} ${styles["primary-button"]}`} disabled={loading}>
                    {loading ? 'Loading...' : 'Submit'}
                </button>
            </form>
                    </div>
                    <div className='col-md-4 col-sm-12 col-lg-4 col-12'>
                    
                    </div>
            </div>
            
        </div>
    );
};

export default StudentForgetPassword;