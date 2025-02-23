import React, { useState } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import TextField from "@mui/material/TextField";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import DialogTitle from "@mui/material/DialogTitle";
import { useNavigate } from "react-router-dom";

// Job component to handle individual job listings and popups
const Job = ({ title, company, location, salary, skills, description }) => {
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
      <div className="col-md-5 col-12 col-sm-12 col-lg-5"></div>
      <div className="col-md-2 col-12 col-sm-12 col-lg-2 job-apply-btn">
        <Button className="w-100" style={{borderRadius:"0px"}} variant="contained" onClick={handleOpen}>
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
  const jobs = [
    {
      title: "Software Engineering",
      company: "Amazon",
      location: "San Francisco, USA",
      salary: 150000,
      skills: "JavaScript, NodeJS, ReactJS, MongoDB, RESTAPI",
      description:
        "AWS Security Operations Centre (SOC) Software Engineering team builds and owns services that automate and power security processes within Amazon. As a SysDev on the SOC Software Engineering team, your role is pivotal in maintaining the robust and innovative solutions of our team. The team works on complex challenges in existing and new system development initiatives, focusing on areas with ambiguity. Your goal is to design and develop software systems that are secure, maintainable, scalable, and extendable and integrate seamlessly with our existing systems. You will develop an understanding of the business impact of your systems and make responsible trade-offs between the short-term operational needs and long-term business objectives.",
    },
    {
      title: "Data Scientist",
      company: "Netflix",
      location: "New York, USA",
      salary: 140000,
      skills: "JavaScript, NodeJS, ReactJS, MongoDB, RESTAPI",
      description:
        "Make an impact with our Technology - Development team as a Technical Lead D365. This diverse team of tech-savvy builders and problem solvers embraces digital transformation, and the possibilities technology brings to the future of our industry. We’re looking for team members who have a strong sense of ownership and drive, and who thrive on delivering high-quality solutions that are redefining the way MNP does business.MNP is proudly Canadian. Providing business strategies and solutions, we are a leading national accounting, tax and business advisory firm in Canada. Entrepreneurial to our core, our talented team members transcend obstacles into opportunities and are successfully transforming mid-market business practices.",
    },
    {
      title: "UI/UX Designer",
      company: "Apple",
      location: "Toronto, Canada",
      salary: 120000,
      skills: "JavaScript, NodeJS, ReactJS, MongoDB, RESTAPI",
      description:
        "The Department of Electrical & Software Engineering within the Schulich School of Engineering is currently seeking a Full-time Temporary Relief Project Administrator for approximately 6 monthsReporting to the Manager, Department Operations, the Project Administrator is responsible for providing accurate information and guidance to faculty.The primary purpose of this position is to assist with the coordination and administration of research accounts for faculty members within the department. This includes the application and award process for new research grants and contracts, supporting new research personnel, processing all research-related transfers, and verification of research accounts. The hours of work are 35 hours per week, Monday to Friday, with normal business hours being from 8:30 a.m. to 4:30 p.m. This position is primarily on campus (minimum 4 days per week) and may be expected to attend events or provide service outside normal working hours.",
    },
  ];

  const [filterLocation, setFilterLocation] = useState("");
  const [filterSalary, setFilterSalary] = useState("");
  const [filterSalaryRange, setFilterSalaryRange] = useState("");

  const uniqueLocations = [...new Set(jobs.map((job) => job.location))];
  const salaryRanges = [
    { label: "Below $100,000", min: 0, max: 100000 },
    { label: "$100,000 - $150,000", min: 100000, max: 150000 },
    { label: "$150,000 and above", min: 150000, max: Infinity },
  ];

  // Filtered job list based on location and salary
  const filteredJobs = jobs.filter((job) => {
    const locationMatch = filterLocation ? job.location === filterLocation : true;
    const salaryMatch = filterSalary ? job.salary >= parseInt(filterSalary) : true;
    const salaryRangeMatch = filterSalaryRange
      ? job.salary >= salaryRanges.find((range) => range.label === filterSalaryRange).min &&
        job.salary <= salaryRanges.find((range) => range.label === filterSalaryRange).max
      : true;
    return locationMatch && salaryMatch && salaryRangeMatch;
  });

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
        {filteredJobs.map((job, index) => (
          <Job
            key={index}
            title={job.title}
            company={job.company}
            salary={job.salary}
            location={job.location}
            skills={job.skills}
            description={job.description}
          />
        ))}
      </div>
    </>
  );
};

export default JobListing;
