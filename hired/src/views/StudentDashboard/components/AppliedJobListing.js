import React, { useState } from "react";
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
        <Button style={{borderRadius:"0px"}} variant="contained" onClick={handleOpen}>
          View
        </Button>
        <Button style={{borderRadius:"0px"}} variant="contained" className="consideration btn btn-secondary">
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
  const jobs = [
    {
      title: "Software Engineering",
      company: "Amazon",
      location: "San Francisco, USA",
      skills: "JavaScript, NodeJS, ReactJS, MongoDB, RESTAPI",
      description:
        "We are looking for a Senior Software Engineer who’s optimizing cloud infrastructure & distributed systems and has experience with scale to join our Capacity & Cloud Economics Engineering team. We enable Affirm to build and scale our Infrastructure globally in an engineering efficient, developer friendly, cost-effective, resilient, performant and secure manner and ensure that Affirm can uphold our SLA commitments. Our work ranges from developing and maintaining a distributed load-testing framework, scaling for the holiday season, developing capacity models, reducing our infrastructure costs, capacity tuning and having fun along the way!",
    },
    {
      title: "Data Scientist",
      company: "Netflix",
      location: "New York, USA",
      skills: "JavaScript, NodeJS, ReactJS, MongoDB, RESTAPI",
      description:
        "Responsible for analyzing large datasets, creating predictive models, and working closely with product teams to make data-driven decisions.",
    },
    {
      title: "UI/UX Designer",
      company: "Apple",
      location: "Toronto, Canada",
      skills: "JavaScript, NodeJS, ReactJS, MongoDB, RESTAPI",
      description:
        "Design and improve user experiences for web and mobile applications, collaborating with development and product teams to enhance user engagement.",
    },
  ];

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