import React, { useState, useEffect } from "react";
import { FaSave } from "react-icons/fa";
import SkillsInput from "./components/SkillsInput";
import axios from 'axios'; // Import axios
import { jwtDecode } from "jwt-decode";

const CreateJob = ({ setJobs }) => {
    const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL;
    const [jobData, setJobData] = useState({
        title: "",
        company: "",
        skills: "",
        description: "",
        location: "",
        salary: ""
    });

    const handleSkillsChange = (skills) => {
        setJobData(prev => ({
            ...prev,
            skills: skills
        }));
    };

  // const handleSubmit = (e) => {
  //   e.preventDefault();
  //   setJobs((prevJobs) => [...prevJobs, { id: Date.now(), ...jobData }]);
  //   setJobData({
  //     title: "",
  //     company: "",
  //     skills: "",
  //     description: "",
  //     location: ""
  //   });
  // }

    const handleChange = (e) => {
        const { name, value } = e.target;
        setJobData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Function to retrieve token from cookies or headers
    // const getTokenFromCookie = () => {
    //     const match = document.cookie.match(/(^| )token=([^;]+)/);
    //     if (match) {
    //         return match[2]; // Return token value
    //     }
    //     return null;
    // };

    // Function to retrieve token from localStorage
    const getTokenFromLocalStorage = () => {
      return localStorage.getItem("studentAuthToken");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log(jobData);
        console.log("Submitting job:", jobData);

       // Retrieve the token from cookies
       const token = getTokenFromLocalStorage(); // Get token from cookies or headers
       console.log("Retrieved Token:", token);

        console.log("Retrieved Token:", token);

        if (!token) {
            console.error("No token found, access denied.");
            return; // Token is missing, don't proceed with the API call
        }

        try {
            const decoded = jwtDecode(token);
            console.log("Decoded Token:", decoded);

            const response = await axios.post(`${BACK_END_URI}/createjobs`, jobData, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
            });

            console.log('Job created:', response.data);

            setJobData({
                title: "",
                company: "",
                skills: "",
                description: "",
                location: "",
                salary:""
            });
        } catch (error) {
            console.error('Error creating job:', error.response ? error.response.data : error.message);
        }

    };

    return (
        <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-4">Create Job</h1>
             <div className="mb-3">
                <label className="form-label">Title:</label>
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
                <SkillsInput
                    value={jobData.skills}
                    onChange={handleSkillsChange}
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
            <div className="mb-3">
                <label className="form-label">Salary Range:</label>
                <input
                    type="text"
                    name="salary"
                    className="form-control"
                    value={jobData.salary}
                    onChange={handleChange}
                    placeholder="e.g., $50,000 - $70,000"
                    required
                />
            </div>
            <button type="submit" className="btn btn-primary" onClick={handleSubmit}>
                <FaSave /> Create
            </button>
        </div>
    );
};

export default CreateJob;