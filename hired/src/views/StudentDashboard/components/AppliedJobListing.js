import React, { useState, useEffect } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { useNavigate } from "react-router-dom";

// Job component to handle individual job listings and popups
const Job = ({ title, company, location, skills, description }) => {
    const [open, setOpen] = useState(false);

    const navigate = useNavigate();

    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    const handleSubmit = () => {
        handleClose();
        navigate("/apply-job"); // Navigate to the job-apply route
    };

    return (
        <div className="row job-list-row-1" data-aos="fade-right">
            <div className="col-md-5 col-12 col-sm-12 col-lg-5">
                <h1 className="job-name">{title}</h1>
                <p className="job-location">{location}</p>
            </div>
            <div className="col-md-4 col-12 col-sm-12 col-lg-4"></div>
            <div className="col-md-3 col-12 col-sm-12 col-lg-3 job-apply-btn">
                <Button style={{ borderRadius: "0px" }} variant="contained" onClick={handleOpen}>
                    View
                </Button>
                <Button style={{ borderRadius: "0px" }} variant="contained" className="consideration btn btn-secondary">
                    Under Consideration
                </Button>
            </div>

            {/* Modal Popup */}
            <Dialog open={open} onClose={handleClose}>
                <DialogContent>
                    <h2>{title}</h2>
                    <p>Company: {company}</p>
                    <p>Location: {location}</p>
                    <p>Skills: {skills}</p>
                    <p>{description}</p>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose} class="btn btn-light">
                        Close
                    </Button>

                </DialogActions>
            </Dialog>
        </div>
    );
};

const AppliedJobListing = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchAppliedJobs = async () => {
            setLoading(true);
            setError(null);

            try {
                const token = localStorage.getItem('studentAuthToken');
                if (!token) {
                    setError("No token found. Please login.");
                    setLoading(false);
                    return;
                }

                const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL;
                const response = await fetch(`${BACK_END_URI}/student/jobs/applied`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                });

                if (!response.ok) {
                    const errorMessage = await response.text();
                    setError(`Error fetching applied jobs: ${response.status} - ${errorMessage}`);
                    setLoading(false);
                    return;
                }

                const data = await response.json();
                setJobs(data);
                setLoading(false);

            } catch (err) {
                console.error("Error fetching applied jobs:", err);
                setError(`Error fetching applied jobs: ${err.message}`);
                setLoading(false);
            }
        };

        fetchAppliedJobs();
    }, []);

    if (loading) {
        return <p>Loading applied jobs...</p>;
    }

    if (error) {
        return <p>Error: {error}</p>;
    }


    return (
        <>
            <div className="right-content">
                <div className="right-content-header" data-aos="fade-right">
                    <div className="container-fluid">
                        <div className="row job-listing-row">
                            <div className="col-md-3 col-12 col-sm-12 col-lg-3">
                                <span className="right-content-h1">Applied Jobs</span>
                            </div>
                            <div className="col-md-6 col-12 col-sm-12 col-lg-6">

                            </div>
                            <div className="col-md-3 col-12 col-sm-12 col-lg-3">
                                <span
                                    className="total-jobs"
                                    style={{
                                        display: "flex",
                                        justifyContent: "right",
                                        textAlign: "right",
                                        alignItems: "right",
                                    }}
                                >
                                    Total Applied Jobs = {jobs.length}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Render each job */}
                {jobs.map((job, index) => (
                    <Job
                        key={index}
                        title={job.title}
                        company={job.company}
                        location={job.location}
                        skills={job.skills}
                        description={job.description}
                    />
                ))}
            </div>
        </>
    );
};

export default AppliedJobListing;