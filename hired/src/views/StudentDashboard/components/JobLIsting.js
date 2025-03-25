import React, { useState, useEffect } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { useNavigate } from "react-router-dom";
import Chip from "@mui/material/Chip";
import axios from "axios";

// Job component to handle individual job listings and popups
const Job = ({ title, company, location, salary, skills, description, jobId, isRecruiterJob, isOpenForAll, isUniversitySpecific }) => {
    const [open, setOpen] = useState(false);
    const navigate = useNavigate();

    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    const handleSubmit = () => {
        handleClose();
        navigate("/resume-upload", { 
            state: { 
                jobId: jobId, 
                isRecruiterJob: isRecruiterJob 
            } 
        });
    };

    return (
        <div className="row job-list-row-1" data-aos="fade-right">
            <div className="col-md-5 col-12 col-sm-12 col-lg-5">
                <h1 className="job-name">
                    {title}
                    {isRecruiterJob && (
                        <Chip 
                            label={isOpenForAll ? "Open for All" : "University Specific"}
                            size="small" 
                            color={isOpenForAll ? "success" : "secondary"}
                            style={{ marginLeft: "10px", fontSize: "0.7rem" }}
                        />
                    )}
                </h1>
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
                    <h2>
                        {title}
                        {isRecruiterJob && (
                            <Chip 
                                label={isOpenForAll ? "Open for All" : "University Specific"}
                                size="small" 
                                color={isOpenForAll ? "success" : "secondary"}
                                style={{ marginLeft: "10px", fontSize: "0.7rem" }}
                            />
                        )}
                    </h2>
                    <p>Company: {company}</p>
                    <p>Location: {location}</p>
                    <p>Skills: {skills}</p>
                    <p>Salary: {salary}</p>
                    <p>{description}</p>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose} className="btn edit-btn">
                        Close
                    </Button>
                    <Button onClick={handleSubmit} className="btn save-btn">
                        Submit Application
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

const JobListing = () => {
    const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL;
    const [regularJobs, setRegularJobs] = useState([]);
    const [recruiterJobs, setRecruiterJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filterLocation, setFilterLocation] = useState("");
    const [filterSalaryRange, setFilterSalaryRange] = useState("");
    const [filterJobType, setFilterJobType] = useState("all"); // "all", "regular", "recruiter"
    const [studentUniversity, setStudentUniversity] = useState("");

    // Fetch student profile to get the university name
    const fetchStudentProfile = async () => {
        try {
            const studentToken = localStorage.getItem('studentAuthToken');
            if (!studentToken) {
                setError("No student token found. Please login.");
                return null;
            }
            const profileResponse = await fetch(`${BACK_END_URI}/api/student/profile`, {
                headers: {
                    Authorization: `Bearer ${studentToken}`,
                    "Content-Type": "application/json",
                },
            });
            if (!profileResponse.ok) {
                const errorMessage = await profileResponse.text();
                console.error(`Error fetching student profile: ${profileResponse.status} - ${errorMessage}`);
                return null;
            }
            const studentData = await profileResponse.json();
            console.log("Student profile data:", studentData);
            const universityName = studentData.university;
            console.log("Student's university name:", universityName);
            setStudentUniversity(universityName);
            return universityName;
        } catch (err) {
            console.error("Error fetching student details:", err);
            return null;
        }
    };

    const fetchAllJobs = async () => {
        setLoading(true);
        setError(null);

        try {
            // Get student's university from profile
            const universityName = await fetchStudentProfile();

            const studentToken = localStorage.getItem('studentAuthToken');
            const recruiterToken = localStorage.getItem('recruiterToken');
            
            if (!studentToken) {
                setError("No student token found. Please login.");
                setLoading(false);
                return;
            }

            // Fetch regular university jobs with student token
            const regularJobsResponse = await fetch(`${BACK_END_URI}/student/jobs`, {
                headers: {
                    Authorization: `Bearer ${studentToken}`,
                    "Content-Type": "application/json",
                },
            });
            let regularJobsData = [];
            if (regularJobsResponse.ok) {
                regularJobsData = await regularJobsResponse.json();
            } else {
                const errorMessage = await regularJobsResponse.text();
                console.error(`Error fetching regular jobs: ${regularJobsResponse.status} - ${errorMessage}`);
            }

            // Fetch recruiter jobs
            let recruiterJobsData = [];
            if (studentToken) {
                try {
                    const recruiterResponse = await axios.get(
                        `${BACK_END_URI}/api/student/jobs`,
                        {
                            headers: {
                                Authorization: `Bearer ${studentToken}`,
                            },
                        }
                    );
                    console.log("Recruiter jobs data from axios:", recruiterResponse.data);
                    recruiterJobsData = recruiterResponse.data || [];
                } catch (axiosError) {
                    console.error("Error fetching with recruiter token:", axiosError);
                }
            } else {
                console.log("No recruiter token found, trying student endpoints");
                try {
                    const studentResponse = await axios.get(
                        `${BACK_END_URI}/api/recruiter/jobs`,
                        {
                            headers: {
                                Authorization: `Bearer ${studentToken}`,
                            },
                        }
                    );
                    console.log("Recruiter jobs data using student token:", studentResponse.data);
                    recruiterJobsData = studentResponse.data || [];
                } catch (studentTokenError) {
                    console.error("Error using student token on recruiter endpoint:", studentTokenError);
                    try {
                        const alternativeResponse = await fetch(`${BACK_END_URI}/api/student/recruiter-jobs`, {
                            headers: {
                                Authorization: `Bearer ${studentToken}`,
                                "Content-Type": "application/json",
                            },
                        });
                        if (alternativeResponse.ok) {
                            recruiterJobsData = await alternativeResponse.json();
                            console.log("Recruiter jobs from alternative endpoint:", recruiterJobsData);
                        } else {
                            const errorMessage = await alternativeResponse.text();
                            console.error(`Error with alternative endpoint: ${alternativeResponse.status} - ${errorMessage}`);
                        }
                    } catch (altError) {
                        console.error("Error with alternative approach:", altError);
                    }
                }
            }

            // Filter recruiter jobs based on student's university name
            const filteredRecruiterJobs = recruiterJobsData.filter(job => {
                // Include if the job is not university specific
                if (!job.isUniversitySpecific) {
                    return true;
                }
                // For university-specific jobs, ensure the student's university is available
                if (!universityName) {
                    console.log("No university name available for student, skipping university-specific job:", job.title);
                    return false;
                }
                // Compare the student's university name with the names inside selectedUniversities
                const studentUniLower = universityName.toLowerCase();
                const isMatched = job.selectedUniversities &&
                    job.selectedUniversities.some(uni => uni.name && uni.name.toLowerCase() === studentUniLower);
                console.log("Job:", job.title);
                console.log("  - isUniversitySpecific:", job.isUniversitySpecific);
                console.log("  - Selected Universities:", job.selectedUniversities);
                console.log("  - Student University:", universityName);
                console.log("  - Matched:", isMatched);
                return isMatched;
            });

            // Mark recruiter jobs accordingly
            const markedRecruiterJobs = filteredRecruiterJobs.map(job => ({
                ...job,
                isOpenForAll: !job.isUniversitySpecific,
                isUniversitySpecific: job.isUniversitySpecific
            }));

            console.log("Final filtered recruiter jobs:", markedRecruiterJobs.length);
            console.log("Regular jobs:", regularJobsData.length);

            setRegularJobs(regularJobsData);
            setRecruiterJobs(markedRecruiterJobs);
            setLoading(false);

        } catch (err) {
            console.error("Error fetching jobs:", err);
            setError(`Error fetching jobs: ${err.message}`);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllJobs();
    }, [BACK_END_URI]);

    // Combine jobs based on filter selection
    const getFilteredJobs = () => {
        let combinedJobs = [];
        if (filterJobType === "all" || filterJobType === "regular") {
            combinedJobs = [...combinedJobs, ...regularJobs.map(job => ({ ...job, isRecruiterJob: false }))];
        }
        if (filterJobType === "all" || filterJobType === "recruiter") {
            combinedJobs = [...combinedJobs, ...recruiterJobs.map(job => ({ ...job, isRecruiterJob: true }))];
        }
        // Apply location and salary filters
        return combinedJobs.filter((job) => {
            const locationMatch = filterLocation ? job.location === filterLocation : true;
            const salaryRangeMatch = filterSalaryRange
                ? (parseFloat(job.salary || 0) >= salaryRanges.find((range) => range.label === filterSalaryRange).min &&
                   parseFloat(job.salary || 0) <= salaryRanges.find((range) => range.label === filterSalaryRange).max)
                : true;
            return locationMatch && salaryRangeMatch;
        });
    };

    // Get unique locations from all jobs
    const getUniqueLocations = () => {
        const allJobs = [...regularJobs, ...recruiterJobs];
        return [...new Set(allJobs.map((job) => job.location).filter(Boolean))];
    };

    const uniqueLocations = getUniqueLocations();
    const salaryRanges = [
        { label: "Below $100,000", min: 0, max: 100000 },
        { label: "$100,000 - $150,000", min: 100000, max: 150000 },
        { label: "$150,000 and above", min: 150000, max: Infinity },
    ];

    const filteredJobs = getFilteredJobs();

    if (loading) {
        return <p>Loading jobs...</p>;
    }

    if (error) {
        return <p>Error: {error}</p>;
    }

    return (
        <>
            <div className="right-content">
                <div className="container" style={{ marginBottom: "20px" }}>
                    <div className="row">
                        <div className="col-md-3">
                            <Select
                                value={filterJobType}
                                onChange={(e) => setFilterJobType(e.target.value)}
                                displayEmpty
                                className="filter-box"
                                fullWidth
                                variant="outlined"
                                size="small"
                            >
                                <MenuItem value="all">All Jobs</MenuItem>
                                <MenuItem value="regular">University Jobs</MenuItem>
                                <MenuItem value="recruiter">Third Party Jobs</MenuItem>
                            </Select>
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

                {filteredJobs.length === 0 ? (
                    <p>No jobs available based on your current filters.</p>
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
                            jobId={job._id}
                            isRecruiterJob={job.isRecruiterJob}
                            isOpenForAll={job.isOpenForAll}
                            isUniversitySpecific={job.isUniversitySpecific}
                        />
                    ))
                )}
            </div>
        </>
    );
};

export default JobListing;