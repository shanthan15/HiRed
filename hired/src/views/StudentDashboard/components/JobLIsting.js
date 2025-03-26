import React, { useState, useEffect } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Chip from "@mui/material/Chip";
import axios from "axios";
import { useNavigate } from "react-router-dom";

// Job component to handle individual job listings and popups
const Job = ({
    title,
    company,
    location,
    salary,
    skills,
    description,
    jobId,
    isRecruiterJob,
    isOpenForAll,
    isUniversitySpecific,
    applicants,
    currentStudentId,
}) => {
    const [open, setOpen] = useState(false);
    const navigate = useNavigate();

    // Check if the current student already applied.
    const hasApplied = applicants?.some(
        (applicant) =>
            // For recruiter jobs, applicant objects include a studentId
            applicant.studentId === currentStudentId
    );

    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    const handleSubmit = () => {
        handleClose();
        navigate("/resume-upload", {
            state: {
                jobId: jobId,
                isRecruiterJob: isRecruiterJob,
            },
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
                <p className="job-salary">Salary: {salary}</p>
            </div>
            <div className="col-md-5 col-12 col-sm-12 col-lg-5"></div>
            <div className="col-md-2 col-12 col-sm-12 col-lg-2 job-apply-btn">
                {hasApplied ? (
                    <Button className="w-100" style={{ borderRadius: "0px" }} variant="contained" disabled>
                        Already Applied
                    </Button>
                ) : (
                    <Button className="w-100" style={{ borderRadius: "0px" }} variant="contained" onClick={handleOpen}>
                        Apply
                    </Button>
                )}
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
    const [filterSkill, setFilterSkill] = useState("");
    const [filterJobType, setFilterJobType] = useState("all"); // "all", "regular", "recruiter"
    const [studentUniversity, setStudentUniversity] = useState("");
    const [currentStudentId, setCurrentStudentId] = useState("");
    const [sortBySalary, setSortBySalary] = useState(false);

    // Fetch student profile to get the university name and student id
    const fetchStudentProfile = async () => {
        try {
            const studentToken = localStorage.getItem("studentAuthToken");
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
            setStudentUniversity(studentData.university);
            setCurrentStudentId(studentData._id); // Save current student's id
            return studentData.university;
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

            const studentToken = localStorage.getItem("studentAuthToken");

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
            try {
                const recruiterResponse = await axios.get(`${BACK_END_URI}/api/student/jobs`, {
                    headers: {
                        Authorization: `Bearer ${studentToken}`,
                    },
                });
                recruiterJobsData = recruiterResponse.data || [];
            } catch (axiosError) {
                console.error("Error fetching recruiter jobs:", axiosError);
            }

            // Filter recruiter jobs based on student's university name
            const filteredRecruiterJobs = recruiterJobsData.filter(job => {
                if (!job.isUniversitySpecific) {
                    return true;
                }
                if (!universityName) {
                    return false;
                }
                const studentUniLower = universityName.toLowerCase();
                const isMatched =
                    job.selectedUniversities &&
                    job.selectedUniversities.some(
                        uni => uni.name && uni.name.toLowerCase() === studentUniLower
                    );
                return isMatched;
            });

            // Mark recruiter jobs accordingly
            const markedRecruiterJobs = filteredRecruiterJobs.map(job => ({
                ...job,
                isOpenForAll: !job.isUniversitySpecific,
                isUniversitySpecific: job.isUniversitySpecific,
            }));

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

    // Combine jobs based on filter selection and apply salary sorting if enabled.
    const getFilteredJobs = () => {
        let combinedJobs = [];
        if (filterJobType === "all" || filterJobType === "regular") {
            combinedJobs = [
                ...combinedJobs,
                ...regularJobs.map(job => ({ ...job, isRecruiterJob: false })),
            ];
        }
        if (filterJobType === "all" || filterJobType === "recruiter") {
            combinedJobs = [
                ...combinedJobs,
                ...recruiterJobs.map(job => ({ ...job, isRecruiterJob: true })),
            ];
        }
        // Apply location and skills filter
        const filteredJobs = combinedJobs.filter(job => {
            const locationMatch = filterLocation
                ? job.location.trim().toLowerCase() === filterLocation.trim().toLowerCase()
                : true;
            let skillMatch = true;
            if (filterSkill) {
                const jobSkills = job.skills.split(",").map(s => s.trim().toLowerCase());
                skillMatch = jobSkills.includes(filterSkill.toLowerCase());
            }
            return locationMatch && skillMatch;
        });
        console.log("Filtered Jobs:", filteredJobs);


        // If sorting is toggled, sort jobs by descending order of minimum salary.
        if (sortBySalary) {
            filteredJobs.sort((a, b) => {
                const extractMin = salaryStr => {
                    if (!salaryStr) return 0;
                    const cleaned = salaryStr.replace(/\$/g, "").replace(/,/g, "").trim();
                    const parts = cleaned.split("-");
                    const min = parseFloat(parts[0]);
                    return isNaN(min) ? 0 : min;
                };
                return extractMin(b.salary) - extractMin(a.salary);
            });
        }
        return filteredJobs;
    };

    // Get unique locations from all jobs using the job response data.
    const getUniqueLocations = () => {
        const allJobs = [...regularJobs, ...recruiterJobs];
        return Array.from(new Set(allJobs.map(job => job.location).filter(Boolean)));
    };

    // Get unique skills from all jobs by splitting the comma separated skills string
    const getUniqueSkills = () => {
        const allJobs = [...regularJobs, ...recruiterJobs];
        const skillsSet = new Set();
        allJobs.forEach(job => {
            if (job.skills) {
                job.skills.split(",").forEach(skill => {
                    const trimmed = skill.trim();
                    if (trimmed) {
                        skillsSet.add(trimmed);
                    }
                });
            }
        });
        return Array.from(skillsSet);
    };

    const uniqueLocations = getUniqueLocations();
    const uniqueSkills = getUniqueSkills();
    const filteredJobs = getFilteredJobs();

    // Toggle sort on/off
    const toggleSort = () => {
        setSortBySalary(prev => !prev);
    };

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
                                onChange={e => setFilterJobType(e.target.value)}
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
                                onChange={e => setFilterLocation(e.target.value)}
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
                                value={filterSkill}
                                onChange={e => setFilterSkill(e.target.value)}
                                displayEmpty
                                className="filter-box"
                                fullWidth
                                variant="outlined"
                                size="small"
                            >
                                <MenuItem value="">All Skills</MenuItem>
                                {uniqueSkills.map((skill, index) => (
                                    <MenuItem key={index} value={skill}>
                                        {skill}
                                    </MenuItem>
                                ))}
                            </Select>
                        </div>
                        <div className="col-md-3">
                            <Button
                                variant="contained"
                                className="filter-box w-100"
                                onClick={toggleSort}
                            >
                                {sortBySalary ? "Unsort" : "Sort by Salary Desc"}
                            </Button>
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
                    <p>No jobs available based on your current filters.</p>
                ) : (
                    filteredJobs.map(job => (
                        <Job
                            key={job._id}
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
                            applicants={job.applicants}  // Pass the applicants list
                            currentStudentId={currentStudentId}  // Pass current student id
                        />
                    ))
                )}
            </div>
        </>
    );
};

export default JobListing;
