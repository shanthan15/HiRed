import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useResume } from "../../../contexts/resumeContext";



const LinkedMiddle = () => {
    const [linkedinLink, setLinkedinLink] = useState("");
    const navigate = useNavigate();
    const { dispatch } = useResume(); // Access context dispatch function
    const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL;

    const handleGenerateResume = async () => {
        if (linkedinLink.trim() === "") {
            alert("Please enter your LinkedIn link before generating a resume.");
            return;
        }

        try {
            // TODO: change the URL before deployment
            const response = await axios.post(`${BACK_END_URI}/resumes/linkedin`, {
                linkedin: linkedinLink,
            });
            console.log("Resume generated successfully:", response.data);

            // Dispatch the fetched resume data to context
            const personalInfo = {
                name: response.data.full_name || "",
                email: response.data.personal_emails[0] || "",
                phone: response.data.personal_numbers[0] || "",
                location: `${response.data.city || ""}, ${response.data.state || ""}, ${response.data.country_full_name || ""}`.trim(),
                linkedin: linkedinLink || "",
                summary: response.data.summary || "",

            };

            dispatch({ type: "UPDATE_PERSONAL_INFO", payload: personalInfo });
            dispatch({ type: "ADD_EDUCATION", payload: response.data.education });
            dispatch({ type: "ADD_EXPERIENCE", payload: response.data.experiences });
            dispatch({ type: "ADD_PROJECT", payload: response.data.accomplishment_projects });
            dispatch({ type: "ADD_SKILL", payload: response.data.skills });

            // Navigate to a resume preview page (if needed)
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
