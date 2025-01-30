import React from "react";
import { useNavigate } from "react-router-dom";

const P404 = () => {
    const navigate = useNavigate();

    const handleGoHome = () => {
        navigate("/");
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
            <div className="text-center">
                <h1 className="text-9xl font-extrabold tracking-widest">‼️404 ‼️</h1>
                <p className="text-2xl mt-4">Page Not Found</p>
                <p className="mt-2 text-gray-500">The page you are looking for does not exist.</p>
                <button 
                    onClick={handleGoHome} 
                    className="mt-6 inline-block px-6 py-3 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition duration-300"
                >
                    Go Home
                </button>
            </div>
        </div>
    );
}

export default P404;