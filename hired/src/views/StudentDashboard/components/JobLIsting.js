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
  applied,
  isOpen,
  onOpen,
  onClose
}) => {
  const navigate = useNavigate();

  const handleSubmit = () => {
    onClose();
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
        <Button
          className="w-100"
          style={{ borderRadius: "0px" }}
          variant="contained"
          onClick={onOpen}
          disabled={applied}
        >
          {applied ? "Applied" : "Apply"}
        </Button>
      </div>

      <Dialog open={isOpen} onClose={onClose}>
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
          <Button onClick={onClose} className="btn edit-btn">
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

const JobListing = ({ selectedJobId: initialSelectedJobId }) => {
  const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL;
  const [regularJobs, setRegularJobs] = useState([]);
  const [recruiterJobs, setRecruiterJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(initialSelectedJobId || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterLocation, setFilterLocation] = useState("");
  const [filterSalaryRange, setFilterSalaryRange] = useState("");
  const [filterJobType, setFilterJobType] = useState("all");
  const [studentUniversity, setStudentUniversity] = useState("");

  const fetchStudentProfile = async () => {
    try {
      const studentToken = localStorage.getItem('studentAuthToken');
      const profileResponse = await fetch(`${BACK_END_URI}/api/student/profile`, {
        headers: { Authorization: `Bearer ${studentToken}` }
      });
      const studentData = await profileResponse.json();
      setStudentUniversity(studentData.university);
      return studentData.university;
    } catch (err) {
      console.error("Error fetching student details:", err);
      return null;
    }
  };

  const fetchAllJobs = async () => {
    setLoading(true);
    try {
      const universityName = await fetchStudentProfile();
      const studentToken = localStorage.getItem('studentAuthToken');

      // Fetch regular jobs with applied status
      const regularResponse = await fetch(`${BACK_END_URI}/student/jobs/with-status`, {
        headers: { Authorization: `Bearer ${studentToken}` }
      });
      const regularJobsData = await regularResponse.json();

      // Fetch recruiter jobs
      const recruiterResponse = await axios.get(`${BACK_END_URI}/api/student/jobs`, {
        headers: { Authorization: `Bearer ${studentToken}` }
      });
      let recruiterJobsData = recruiterResponse.data;

      // Filter recruiter jobs based on university
      const filteredRecruiterJobs = recruiterJobsData.filter(job => {
        if (!job.isUniversitySpecific) return true;
        return job.selectedUniversities?.some(uni => 
          uni.name?.toLowerCase() === universityName?.toLowerCase()
        );
      });

      // Fetch applied job IDs for recruiter jobs
      const applicationsResponse = await axios.get(`${BACK_END_URI}/student/applications`, {
        headers: { Authorization: `Bearer ${studentToken}` }
      });
      const appliedJobIds = applicationsResponse.data.map(app => app.jobId);

      // Mark applied status for recruiter jobs
      const markedRecruiterJobs = filteredRecruiterJobs.map(job => ({
        ...job,
        applied: appliedJobIds.includes(job._id),
        isRecruiterJob: true,
        isOpenForAll: !job.isUniversitySpecific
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
  }, []);

  useEffect(() => {
    if (initialSelectedJobId) {
      setSelectedJobId(initialSelectedJobId);
    }
  }, [initialSelectedJobId]);

  const getFilteredJobs = () => {
    let combinedJobs = [];
    if (filterJobType === "all" || filterJobType === "regular") {
      combinedJobs = [...combinedJobs, ...regularJobs];
    }
    if (filterJobType === "all" || filterJobType === "recruiter") {
      combinedJobs = [...combinedJobs, ...recruiterJobs];
    }

    return combinedJobs.filter(job => {
      const locationMatch = filterLocation ? job.location === filterLocation : true;
      const salaryMatch = filterSalaryRange ? 
        salaryRanges.find(range => range.label === filterSalaryRange)?.check(job.salary) :
        true;
      return locationMatch && salaryMatch;
    });
  };

  const salaryRanges = [
    { label: "Below $100,000", check: salary => salary < 100000 },
    { label: "$100,000 - $150,000", check: salary => salary >= 100000 && salary <= 150000 },
    { label: "$150,000 and above", check: salary => salary > 150000 }
  ];

  const filteredJobs = getFilteredJobs();

  if (loading) return <p>Loading jobs...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div className="right-content">
      <div className="container filter-container">
        <div className="row">
          <div className="col-md-3">
            <Select
              value={filterJobType}
              onChange={(e) => setFilterJobType(e.target.value)}
              displayEmpty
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
              fullWidth
              variant="outlined"
              size="small"
            >
              <MenuItem value="">All Locations</MenuItem>
              {[...new Set([...regularJobs, ...recruiterJobs].map(j => j.location))].map(loc => (
                <MenuItem key={loc} value={loc}>{loc}</MenuItem>
              ))}
            </Select>
          </div>
          <div className="col-md-3">
            <Select
              value={filterSalaryRange}
              onChange={(e) => setFilterSalaryRange(e.target.value)}
              displayEmpty
              fullWidth
              variant="outlined"
              size="small"
            >
              <MenuItem value="">All Salary Ranges</MenuItem>
              {salaryRanges.map(range => (
                <MenuItem key={range.label} value={range.label}>{range.label}</MenuItem>
              ))}
            </Select>
          </div>
        </div>
      </div>

      <div className="right-content-header">
        <div className="container">
          <div className="row job-listing-row">
            <div className="col-md-3">
              <h1>Available Jobs</h1>
            </div>
            <div className="col-md-2 offset-md-7">
              <span>Total Jobs = {filteredJobs.length}</span>
            </div>
          </div>
        </div>
      </div>

      {filteredJobs.map(job => (
        <Job
          key={job._id}
          {...job}
          isOpen={selectedJobId === job._id}
          onOpen={() => setSelectedJobId(job._id)}
          onClose={() => setSelectedJobId(null)}
        />
      ))}
    </div>
  );
};

export default JobListing;