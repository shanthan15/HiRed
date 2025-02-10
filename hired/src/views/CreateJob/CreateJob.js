import React, { useState } from "react";
import { FaSave } from "react-icons/fa";
import axios from 'axios'; // Import axios
import { jwtDecode } from "jwt-decode";

const CreateJob = ({ setJobs }) => {
    const [jobData, setJobData] = useState({
        title: "",
        company: "",
        skills: "",
        description: "",
        location: ""
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setJobData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Function to retrieve token from cookies or headers
    const getTokenFromCookie = () => {
        const match = document.cookie.match(/(^| )token=([^;]+)/);
        if (match) {
            return match[2]; // Return token value
        }
        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log(jobData);
        console.log("Submitting job:", jobData);

       // Retrieve the token from cookies
       const token = getTokenFromCookie(); // Get token from cookies or headers
       console.log("Retrieved Token:", token);

       if (!token) {
           console.error("No token found, access denied.");
           return; // Token is missing, don't proceed with the API call
       }


    try {
        try {
            // Decode the JWT to get the payload
            const decoded = jwtDecode(token);
            console.log("Decoded Token:", decoded);
            const response = await axios.post('http://localhost:3001/jobs', jobData, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
            });

            console.log('Job created:', response.data);
            // Clear form or handle successful response
            setJobData({
                title: "",
                company: "",
                skills: "",
                description: "",
                location: ""
            });
        } catch (error) {
            console.error('Error creating job:', error.response ? error.response.data : error.message);
            // Handle API error
        }

    } catch (error) {
        console.error('Invalid token or decoding error:', error);
        // Handle invalid token error (e.g., log out the user)
    }
    };

    return (
        <div className="page">
            <h2>Create Job</h2>
            <form onSubmit={handleSubmit}>
                <div className="mb-3">
                    <label className="form-label">Job Title:</label>
                    <input
                        type="text"
                        name="title"
                        className="form-control"
                        value={jobData.title}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="mb-3">
                    <label className="form-label">Company:</label>
                    <input
                        type="text"
                        name="company"
                        className="form-control"
                        value={jobData.company}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="mb-3">
                    <label className="form-label">Required Skills:</label>
                    <input
                        type="text"
                        name="skills"
                        className="form-control"
                        value={jobData.skills}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="mb-3">
                    <label className="form-label">Job Description:</label>
                    <textarea
                        name="description"
                        className="form-control"
                        value={jobData.description}
                        onChange={handleChange}
                        rows="4"
                        required
                    />
                </div>
                <div className="mb-3">
                    <label className="form-label">Location:</label>
                    <input
                        type="text"
                        name="location"
                        className="form-control"
                        value={jobData.location}
                        onChange={handleChange}
                        required
                    />
                </div>
                <button type="submit" className="btn btn-primary">
                    <FaSave /> Create
                </button>
            </form>
        </div>
    );
};

export default CreateJob;