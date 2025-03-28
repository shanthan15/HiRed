import React, { useState } from "react";
import axios from "axios"; // Import axios
import { useNavigate } from "react-router-dom"; // Import useNavigate for navigation

const LinkedMiddle = () => {
    const [linkedinLink, setLinkedinLink] = useState("");
    const navigate = useNavigate(); // Initialize useNavigate hook for page navigation

    const handleGenerateResume = () => {
        if (linkedinLink.trim() === "") {
            alert("Please enter your LinkedIn link before generating a resume.");
            return;
        }

        // Sending the LinkedIn URL to the backend using axios
        axios.post("/api/generate-resume", { linkedinLink })
            .then((response) => {
                alert(`Resume generated for: ${linkedinLink}`);
                // You can handle the response here, e.g., navigate to a page or show further details
            })
            .catch((error) => {
                console.error("There was an error generating the resume:", error);
                alert("Error generating the resume. Please try again.");
            });
    };

    const handleNoLinkedIn = () => {
        // Navigate to the /create-manual-resume page when the user doesn't have LinkedIn
        navigate("/create-manual-resume");
    };

    return (
        <div>
            <div className="right-content">
                <div className="right-content-header" style={{ backgroundColor: "none" }} data-aos="fade-right">
                    <div className="container mt-4">
                        <h2 style={{ fontSize: "18px;" }}>Generate Your Resume</h2>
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
}

export default LinkedMiddle;
