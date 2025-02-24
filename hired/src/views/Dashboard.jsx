import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Dashboard = () => {
    const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL
    const [message, setMessage] = useState("");
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true); // Loading state

    useEffect(() => {
        const token = localStorage.getItem("authToken");
        // console.log("The token = ", token);
    
        // if (!token) {
        //     console.log("No token found in localStorage"); // Debugging
        //     setError("No token found, please login!");
        //     navigate("/login");
        //     return;
        // }
    
        // console.log("Token from LocalStorage:", token); // Debugging
        // console.log(token);
        
        axios.get(`${BACK_END_URI}/dashboard`, {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then((response) => {
            console.log("Server Response:", response.data);
            setUser(response.data.user); // Assuming backend sends user data
        })
        .catch((err) => {
            console.error("Error in Axios request:", err);
            setError("Invalid or expired token, please login again!");
            localStorage.removeItem("token");
            navigate("/login");
        });
    }, [navigate]);

    return (
        <div>
            <h1>Dashboard</h1>
            <p>{message}</p>
        </div>
    );
};

export default Dashboard;
