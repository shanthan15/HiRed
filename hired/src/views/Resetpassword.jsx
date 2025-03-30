import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";

const Resetpassword = () => {
    const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL
    const navigate = useNavigate();
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const handleGoHome = () => {
        navigate("/");
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }
        if (newPassword.length < 8) {
            setError("Password must be at least 8 characters long");
            return;
        }
        if (!/[A-Z]/.test(newPassword)) {
            setError("Password must contain at least one uppercase letter");
            return;
        }
        if (!/[a-z]/.test(newPassword)) {
            setError("Password must contain at least one lowercase letter");
            return;
        }
        if (!/[0-9]/.test(newPassword)) {
            setError("Password must contain at least one number");
            return;
        }
        if (!/[!@#$%^&*]/.test(newPassword)) {
            setError("Password must contain at least one special character");
            return;
        }

        axios.post(`${BACK_END_URI}/university-pwd-reset/resetpassword`, {token, newPassword})
        .then((result) => console.log(result))
        .catch((error) => console.log(error));
        // Add your password reset logic here
        // For example, make an API call to reset the password
        console.log("New Password:", newPassword);
        // On success, navigate to the home page or show a success message
        navigate("/");
    };

    return (
        <div className="d-flex align-items-center justify-content-center min-vh-100 bg-gray-100 text-black" data-aos="zoom-in">
            <div className="p-5 text-center bg-white bg-opacity-20 backdrop-filter backdrop-blur-lg p-10 rounded-lg shadow-lg glass-effect" style={{ borderRadius: '20px' }}>
                <h1 style={{color:"#36B6FF"}} className="display-1 font-weight-bold">Reset Password</h1>
                <form onSubmit={handleSubmit} className="mt-4">
                    <div className="form-group mt-3">
                        <label htmlFor="newPassword">New Password</label>
                        <input 
                            type="password" 
                            className="form-control" 
                            id="newPassword" 
                            value={newPassword} 
                            onChange={(e) => setNewPassword(e.target.value)} 
                            required 
                        />
                    </div>
                    <div className="form-group mt-3">
                        <label htmlFor="confirmPassword">Confirm Password</label>
                        <input 
                            type="password" 
                            className="form-control" 
                            id="confirmPassword" 
                            value={confirmPassword} 
                            onChange={(e) => setConfirmPassword(e.target.value)} 
                            required 
                        />
                    </div>
                    {error && <p className="text-danger mt-3">{error}</p>}
                    <button type="submit" className="btn btn-primary mt-4">Reset Password</button>
                </form>
                <button 
                    onClick={handleGoHome} 
                    className="btn btn-secondary mt-4"
                >
                    Go Home
                </button>
            </div>
        </div>
    );
}

export default Resetpassword;