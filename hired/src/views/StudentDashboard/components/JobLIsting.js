import React, { useState, useEffect } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { useNavigate } from "react-router-dom";

// Job component to handle individual job listings and popups
const Job = ({ title, company, location, salary, skills, description, jobId }) => { //add jobId prop
    const [open, setOpen] = useState(false);
    const navigate = useNavigate();

    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    const handleSubmit = () => { //modify the url
        handleClose();
        navigate("/resume-upload", { state: { jobId: jobId } }); // Navigate to the job-apply route
    };

    return (
        <div className="row job-list-row-1" data-aos="fade-right">
            <div className="col-md-5 col-12 col-sm-12 col-lg-5">
                <h1 className="job-name">{title}</h1>
                <p className="job-location">{location}</p>
            </div>
            <div className="col-md-5 col-12 col-sm-12 col-lg-5"></div>
            <div className="col-md-2 col-12 col-sm-12 col-lg-2 job-apply-btn">
                <Button className="w-100" style={{ borderRadius: "0px" }} variant="contained" onClick={handleOpen}>
                    Apply
                </Button>
            </div>

            {/* Modal Popup */}
            <Dialog open={open} onClose={handleClose}>
                <DialogContent>
                    <h2>{title}</h2>
                    <p>Company: {company}</p>
                    <p>Location: {location}</p>
                    <p>Skills: {skills}</p>
                    <p>Salary: {salary}</p>
                    <p>{description}</p>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose} class="btn edit-btn">
                        Close
                    </Button>
                    <Button onClick={handleSubmit} class="btn save-btn">
                        Submit Application
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

const JobListing = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filterLocation, setFilterLocation] = useState("");
    const [filterSalaryRange, setFilterSalaryRange] = useState("");

    useEffect(() => {
        const fetchUniversityJobs = async () => {
            setLoading(true);
            setError(null);

            try {
                const token = localStorage.getItem('token');
                console.log(token);
                if (!token) {
                    setError("No token found. Please login.");
                    setLoading(false);
                    return;
                }

                const response = await fetch('http://localhost:3001/student/jobs', {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                });

                if (!response.ok) {
                    const errorMessage = await response.text(); // Or response.json()
                    setError(`Error fetching jobs: ${response.status} - ${errorMessage}`);
                    setLoading(false);
                    return;
                }

                const data = await response.json();
                setJobs(data);
                setLoading(false);

            } catch (err) {
                console.error("Error fetching jobs:", err);
                setError(`Error fetching jobs: ${err.message}`);
                setLoading(false);
            }
        };

        fetchUniversityJobs();
    }, []);

    const uniqueLocations = [...new Set(jobs.map((job) => job.location))];
    const salaryRanges = [
        { label: "Below $100,000", min: 0, max: 100000 },
        { label: "$100,000 - $150,000", min: 100000, max: 150000 },
        { label: "$150,000 and above", min: 150000, max: Infinity },
    ];

    // Filtered job list based on location and salary
    const filteredJobs = jobs.filter((job) => {
        const locationMatch = filterLocation ? job.location === filterLocation : true;
        const salaryRangeMatch = filterSalaryRange
            ? job.salary >= salaryRanges.find((range) => range.label === filterSalaryRange).min &&
            job.salary <= salaryRanges.find((range) => range.label === filterSalaryRange).max
            : true;
        return locationMatch && salaryRangeMatch;
    });


    if (loading) {
        return <p>Loading jobs...</p>; // Or your existing loading indicator
    }

    if (error) {
        return <p>Error: {error}</p>; // Or your existing error display
    }

    return (
        <>
            <div className="right-content">
                <div className="container" style={{ marginBottom: "20px" }}>
                    <div className="row">
                        <div className="col-md-6">

                        </div>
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
                                <span
                                    className="total-jobs"
                                    style={{
                                        textAlign: "right",
                                    }}
                                >
                                    Total Jobs = {filteredJobs.length}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Render each job */}
                {filteredJobs.length === 0 ? (
                    <p>No jobs available for your university right now.</p>
                ) : (
                    filteredJobs.map((job, index) => (
                        <Job
                            key={index}
                            title={job.title}
                            company={job.company}
                            salary={job.salary}
                            location={job.location}
                            skills={job.skills}
                            description={job.description}
                            jobId={job._id} //pass jobId to JOB component
                        />
                    ))
                )}

            </div>
        </>
    );
};

export default JobListing;