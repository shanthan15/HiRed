import { useEffect, useState } from "react";

const Dashboard = () => {
    const [message, setMessage] = useState("");

    useEffect(() => {
        // Check if token is in URL
        const urlToken = new URLSearchParams(window.location.search).get("token");

        if (urlToken) {
            // Store token in localStorage for future requests
            localStorage.setItem("token", urlToken);
        }

        // Retrieve token from localStorage
        const storedToken = localStorage.getItem("token");

        if (storedToken) {
            // Fetch data from the protected dashboard route
            fetch("http://localhost:3001/dashboard", {  // Ensure backend runs on port 5000
                headers: {
                    "Authorization": `Bearer ${storedToken}`
                }
            })
            .then(res => res.json())
            .then(data => setMessage(data.message))
            .catch(err => {
                console.error("Error fetching dashboard:", err);
                setMessage("Failed to load dashboard.");
            });
        } else {
            setMessage("No token found, please log in.");
        }
    }, []);

    return (
        <div>
            <h1>Dashboard</h1>
            <p>{message}</p>
        </div>
    );
};

export default Dashboard;
