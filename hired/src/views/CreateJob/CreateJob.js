import React, { useState } from "react";
import { FaSave } from "react-icons/fa";
import axios from 'axios'; // Import axios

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

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("Submitting job:", jobData); // Add this line for debugging

        try {
            const token = localStorage.getItem('token'); // Or wherever you store the token
            console.log("Retrieved Token", token);

            const response = await axios.post('http://localhost:3001/jobs', jobData, { // Make sure the path matches your backend route AND uses axios
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // Include the token
                }
            });

            console.log("Job created:", response.data);

            setJobData({  //Clear the input form after submit
                title: "",
                company: "",
                skills: "",
                description: "",
                location: ""
            });

        } catch (error) {
            console.error("Error creating job:", error);
            if (error.response) {
                console.error("Error response data:", error.response.data);
                // Handle the server-side error (e.g., display an error message to the user)
            } else {
                // Handle network errors or other issues
                console.error("Network error:", error.message);
            }
            // Handle the error in the UI (e.g., display an error message)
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