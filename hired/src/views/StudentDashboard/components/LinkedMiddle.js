import React, { useState, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useResume } from "../../../contexts/resumeContext"; // Import the custom hook

const LinkedMiddle = () => {
    const [linkedinLink, setLinkedinLink] = useState("");
    const navigate = useNavigate();
    const { dispatch } = useResume(); // Access context dispatch function

    const handleGenerateResume = async () => {
        if (linkedinLink.trim() === "") {
            alert("Please enter your LinkedIn link before generating a resume.");
            return;
        }

        try {
            const response = await axios.get("http://192.168.4.46:3001/resumes/linkedin");
            console.log("Resume generated successfully:", response.data);

            // Dispatch the fetched resume data to context
            dispatch({ type: "UPDATE_PERSONAL_INFO", payload: response.data.personalInfo });
            dispatch({ type: "ADD_EDUCATION", payload: response.data.education });
            dispatch({ type: "ADD_EXPERIENCE", payload: response.data.experience });
            dispatch({ type: "ADD_PROJECT", payload: response.data.projects });
            dispatch({ type: "ADD_SKILL", payload: response.data.skills });

            // Navigate to a resume preview page (if needed)
            console.log("Updated context with resume data:", );
            navigate("/create-manual-resume");

        } catch (error) {
            console.error("There was an error generating the resume:", error);
            alert("Error generating the resume. Please try again.");
        }
    };

    const handleNoLinkedIn = () => {
        navigate("/create-manual-resume");
    };

    return (
        <div>
            <div className="right-content">
                <div className="right-content-header" data-aos="fade-right">
                    <div className="container mt-4">
                        <h2 style={{ fontSize: "18px" }}>Generate Your Resume</h2>
                        <div className="card-body">
                            <div className="mb-3">
                                <input
                                    type="text"
                                    placeholder="Enter your LinkedIn profile link"
                                    value={linkedinLink}
                                    onChange={(e) => setLinkedinLink(e.target.value)}
                                    className="form-control create-resume-input-box"
                                />
                            </div>
                            <div className="d-flex justify-content-between">
                                <button onClick={handleNoLinkedIn} className="btn edit-btn">
                                    I don't have LinkedIn
                                </button>
                                <button onClick={handleGenerateResume} className="btn save-btn">
                                    Generate Resume
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LinkedMiddle;
