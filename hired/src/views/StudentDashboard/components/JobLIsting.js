import React, { useState, useEffect } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { useNavigate } from "react-router-dom";

// Job component to handle individual job listings and popups
const Job = ({ job, handleOpenPopup }) => {
    const { title, company, location, salary, skills, description, _id, applied } = job;

    return (
        <div className="row job-list-row-1" data-aos="fade-right">
            <div className="col-md-5 col-12 col-sm-12 col-lg-5">
                <h1 className="job-name">{title}</h1>
                <p className="job-location">{location}</p>
            </div>
            <div className="col-md-5 col-12 col-sm-12 col-lg-5"></div>
            <div className="col-md-2 col-12 col-sm-12 col-lg-2 job-apply-btn">
                <Button 
                    className="w-100" 
                    style={{ borderRadius: "0px" }} 
                    variant="contained" 
                    onClick={() => !applied && handleOpenPopup(job)}
                    disabled={applied}
                >
                    {applied ? "Applied" : "Apply"}
                </Button>
            </div>
        </div>
    );
};

const JobListing = (selectedJobId) => {
    const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL;
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filterLocation, setFilterLocation] = useState("");
    const [filterSalaryRange, setFilterSalaryRange] = useState("");
    const [selectedJob, setSelectedJob] = useState(null); // State for opening popup
    const [openJobId, setOpenJobId] = useState(null); // Track which job's modal is open

    const navigate = useNavigate();

    useEffect(() => {
        const fetchUniversityJobs = async () => {
            setLoading(true);
            setError(null);

            try {
                const token = localStorage.getItem('studentAuthToken');
                console.log(token);
                if (!token) {
                    setError("No token found. Please login.");
                    setLoading(false);
                    return;
                }

                const response = await fetch(`${BACK_END_URI}/student/jobs/with-status`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                });

                if (!response.ok) {
                    const errorMessage = await response.text();
                    setError(`Error fetching jobs: ${response.status} - ${errorMessage}`);
                    setLoading(false);
                    return;
                }

                const data = await response.json();
                setJobs(data);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching jobs:", err);
                setError('Error fetching jobs: ' + err.message);
                setLoading(false);
            }
        };

        fetchUniversityJobs();
    }, []);

    useEffect(() => {
        if (selectedJobId && jobs.length > 0) {
            const job = jobs.find(j => j._id === selectedJobId);
            if (job) {
                setSelectedJob(job);
            }
        }
    }, [selectedJobId, jobs]);

    const uniqueLocations = [...new Set(jobs.map((job) => job.location))];
    const salaryRanges = [
        { label: "Below $100,000", min: 0, max: 100000 },
        { label: "$100,000 - $150,000", min: 100000, max: 150000 },
        { label: "$150,000 and above", min: 150000, max: Infinity },
    ];

    const filteredJobs = jobs.filter((job) => {
        const locationMatch = filterLocation ? job.location === filterLocation : true;
        const salaryRangeMatch = filterSalaryRange
            ? job.salary >= salaryRanges.find((range) => range.label === filterSalaryRange).min &&
              job.salary <= salaryRanges.find((range) => range.label === filterSalaryRange).max
            : true;
        return locationMatch && salaryRangeMatch;
    });

    useEffect(() => {
        if (selectedJobId) {
            const job = jobs.find(j => j._id === selectedJobId);
            if (job) {
                setSelectedJob(job);
            }
        }
    }, [selectedJobId, jobs]);
    
    // Function to open popup for a specific job
    const handleOpenPopup = (job) => {
        setSelectedJob(job);
        localStorage.setItem("jobIdForApplication", job._id);
    };

    // Function to close popup
    const handleClosePopup = () => {
        setSelectedJob(null);
    };

    // Function to handle notification click and open job popup
    const handleNotificationClick = (jobId) => {
        const job = jobs.find((j) => j._id === jobId);
        if (job) {
            setSelectedJob(job);
        }
    };

    if (loading) return <p>Loading jobs...</p>;
    if (error) return <p>Error: {error}</p>;

    return (
        <>
            <div className="right-content">
                <div className="container" style={{ marginBottom: "20px" }}>
                    <div className="row">
                        <div className="col-md-6"></div>
                        <div className="col-md-3">
                            <Select
                                value={filterLocation}
                                onChange={(e) => setFilterLocation(e.target.value)}
                                displayEmpty
                                className="filter-box"
                                fullWidth
                                variant="outlined"
                                size="small"
                            >
                                <MenuItem value="">All Locations</MenuItem>
                                {uniqueLocations.map((location, index) => (
                                    <MenuItem key={index} value={location}>
                                        {location}
                                    </MenuItem>
                                ))}
                            </Select>
                        </div>
                        <div className="col-md-3">
                            <Select
                                value={filterSalaryRange}
                                onChange={(e) => setFilterSalaryRange(e.target.value)}
                                displayEmpty
                                fullWidth
                                className="filter-box"
                                variant="outlined"
                                size="small"
                            >
                                <MenuItem value="">All Salary Ranges</MenuItem>
                                {salaryRanges.map((range, index) => (
                                    <MenuItem key={index} value={range.label}>
                                        {range.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </div>
                    </div>
                </div>

                <div className="right-content-header" data-aos="fade-right">
                    <div className="container">
                        <div className="row job-listing-row">
                            <div className="col-md-3 col-12 col-sm-12 col-lg-3">
                                <span className="right-content-h1">Available Jobs</span>
                            </div>
                            <div className="col-md-7 col-12 col-sm-12 col-lg-7"></div>
                            <div className="col-md-2 col-12 col-sm-12 col-lg-2">
                                <span className="total-jobs" style={{ textAlign: "right" }}>
                                    Total Jobs = {filteredJobs.length}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {filteredJobs.length === 0 ? (
                    <p>No jobs available for your university right now.</p>
                ) : (
                    filteredJobs.map((job, index) => (
                        <Job key={index} job={job} handleOpenPopup={handleOpenPopup} />
                    ))
                )}
            </div>

            {/* Job Details Popup */}
            {selectedJob && (
                <Dialog open={Boolean(selectedJob)} onClose={handleClosePopup}>
                    <DialogContent>
                        <h2>{selectedJob.title}</h2>
                        <p>Company: {selectedJob.company}</p>
                        <p>Location: {selectedJob.location}</p>
                        <p>Skills: {selectedJob.skills}</p>
                        <p>Salary: {selectedJob.salary}</p>
                        <p>{selectedJob.description}</p>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleClosePopup} className="btn edit-btn">
                            Close
                        </Button>
                        <Button onClick={() => navigate("/resume-upload", { state: { jobId: selectedJob._id } })} className="btn save-btn">
                            Submit Application
                        </Button>
                    </DialogActions>
                </Dialog>
            )}
        </>
    );
};

export default JobListing;