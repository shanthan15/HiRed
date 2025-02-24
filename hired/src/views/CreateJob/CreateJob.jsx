import React, { useState, useEffect } from "react";
import { FaSave } from "react-icons/fa";
import SkillsInput from "./components/SkillsInput";
import axios from 'axios';
import { jwtDecode } from "jwt-decode";

const CreateJob = ({ setJobs }) => {
    const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL;
    const [jobData, setJobData] = useState({
        title: "",
        company: "",
        skills: "",
        description: "",
        location: "",
        salary: "",
        universityName: null, // Added to store the university name
    });
    const [postingForUniversity, setPostingForUniversity] = useState(false);
    const [universities, setUniversities] = useState([]);
    const [selectedUniversity, setSelectedUniversity] = useState("");
    const [alertMessage, setAlertMessage] = useState("");
    const [alertType, setAlertType] = useState("");
    const [showAlert, setShowAlert] = useState(false);

    useEffect(() => {
        const fetchUniversities = async () => {
            try {
                const response = await axios.get("http://localhost:3001/universities");
                setUniversities(response.data);
            } catch (error) {
                console.error("Error fetching universities:", error);
                setAlertType("error");
                setAlertMessage("Failed to load universities. Please try again.");
                setShowAlert(true);
            }
        };

        fetchUniversities();
    }, []);

    const handleSkillsChange = (skills) => {
        setJobData(prev => ({
            ...prev,
            skills: skills
        }));
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setJobData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const getTokenFromLocalStorage = () => {
        return localStorage.getItem("authToken");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log(jobData);
        console.log("Submitting job:", jobData);

        const token = getTokenFromLocalStorage();
        console.log("Retrieved Token:", token);

        if (!token) {
            console.error("No token found, access denied.");
            return;
        }

        try {
          // If posting for a university, include the university name in the jobData
            const payload = {
                ...jobData,
                universityName: postingForUniversity ? universities.find(u => u.id === selectedUniversity)?.name : null,
            };

            const decoded = jwtDecode(token);
            console.log("Decoded Token:", decoded);

            const response = await axios.post(`${BACK_END_URI}/createjobs`, payload, {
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
                salary: "",
                universityName: null // Reset the value
            });
          setPostingForUniversity(false);
          setSelectedUniversity(""); // Reset the selected university
        } catch (error) {
            console.error('Error creating job:', error.response ? error.response.data : error.message);
        }
    };

    return (
        <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-4">Create Job</h1>

            <div className="mb-3 form-check">
                <input
                    type="checkbox"
                    className="form-check-input"
                    id="postingForUniversity"
                    checked={postingForUniversity}
                    onChange={(e) => setPostingForUniversity(e.target.checked)}
                />
                <label className="form-check-label" htmlFor="postingForUniversity">
                    Posting job for university?
                </label>
            </div>

            {postingForUniversity && (
                <div className="mb-3">
                    <label className="form-label">Select University:</label>
                    <select
                    className="form-control"
                    value={selectedUniversity}
                    onChange={(e) => {console.log(e.target.value); setSelectedUniversity(e.target.value)}}
                    required={postingForUniversity}
                >
                    <option value="">Select a university</option>
                    {universities.map((university) => (
                        <option key={university.id} value={university.id}>
                            {university.name}
                        </option>
                    ))}
                </select>
                </div>
            )}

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