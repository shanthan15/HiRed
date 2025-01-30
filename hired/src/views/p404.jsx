import React from "react";
import { useNavigate } from "react-router-dom";

const P404 = () => {
    const navigate = useNavigate();

    const handleGoHome = () => {
        navigate("/");
    };

    return (
        <div className="d-flex align-items-center justify-content-center min-vh-100 bg-gray-100 text-black">
            <div className="p-5 text-center bg-white bg-opacity-20 backdrop-filter backdrop-blur-lg p-10 rounded-lg shadow-lg glass-effect" style={{ borderRadius: '20px' }}>
                <h1 className="display-1 font-weight-bold">‼️404 ‼️</h1>
                <p className="h4 mt-4">Page Not Found</p>
                <p className="mt-2 text-muted">The page you are looking for does not exist.</p>
                <button 
                    onClick={handleGoHome} 
                    className="btn btn-primary mt-4"
                >
                    Go Home
                </button>
            </div>
        </div>
    );
}

export default P404;