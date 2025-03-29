import React, { useState, useEffect } from "react";
import axios from "axios";
import { Button, Dialog, DialogContent, DialogActions } from "@mui/material";

const AppliedJobListing = () => {
  const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL;
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    const fetchAppliedJobs = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("studentAuthToken");

        // Fetch jobs from both endpoints
        const [regularJobsResponse, recruiterJobsResponse] = await Promise.all([
          axios.get(`${BACK_END_URI}/student/jobs/applied`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${BACK_END_URI}/api/recruiter-apply/recruiter-jobs/applied`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        // Mark each job with its type
        const regularJobs = regularJobsResponse.data.map((job) => ({
          ...job,
          jobType: "regular",
        }));
        const recruiterJobs = recruiterJobsResponse.data.map((job) => ({
          ...job,
          jobType: "recruiter",
        }));

        // Combine both lists
        setAppliedJobs([...regularJobs, ...recruiterJobs]);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching applied jobs:", err);
        setError("Failed to fetch applied jobs. Please try again later.");
        setLoading(false);
      }
    };

    fetchAppliedJobs();
  }, [BACK_END_URI]);

  // Helper function to get status text for recruiter jobs
  const getRecruiterStatus = (job) => {
    if (job.applicants && job.applicants.length > 0) {
      const statusCode = job.applicants[0].status;
      switch (statusCode) {
        case 0:
          return "Pending";
        case 1:
          return "Approved";
        case 2:
          return "Rejected";
        default:
          return "Unknown";
      }
    }
    return "Pending";
  };

  // Determine button color based on status
  const getButtonColor = (job) => {
    if (job.jobType === "recruiter") {
      const status = getRecruiterStatus(job);
      if (status === "Approved") return "success";
      if (status === "Rejected") return "error";
      return "warning"; // for Pending or any other status
    }
    return "warning"; // Regular jobs default to Pending
  };

  const handleOpenDetails = (job) => {
    setSelectedJob(job);
  };

  const handleCloseDetails = () => {
    setSelectedJob(null);
  };

  if (loading) {
    return (
      <div className="right-content">
        <div className="container text-center mt-5">
          <p>Loading jobs...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="right-content">
        <div className="container mt-3">
          <p className="text-danger">{error}</p>
        </div>
      </div>
    );
  }

  if (appliedJobs.length === 0) {
    return (
      <div className="right-content">
        <div className="container text-center mt-5">
          <h5>You haven't applied to any jobs yet.</h5>
        </div>
      </div>
    );
  }

  return (
    <div className="right-content">
      <div className="container mt-4">
        {/* Header Layout */}
        <div className="job-listing-header mb-4 p-3 border rounded d-flex justify-content-between align-items-center">
          <h4 className="mb-0">Applied Jobs</h4>
          <span className="job-count">Total Jobs = {appliedJobs.length}</span>
        </div>

        {/* Job List */}
        {appliedJobs.map((job) => (
          <div
            className="row job-list-row-1 mb-3 p-3 border rounded"
            key={job._id}
            data-aos="fade-right"
            onClick={() => handleOpenDetails(job)}
            style={{ cursor: "pointer" }}
          >
            <div className="col-md-5 col-12">
              <h5 className="job-name">{job.title}</h5>
              <p className="job-location">{job.location || "N/A"}</p>
            </div>
            <div className="col-md-5 col-12">
              <p>{job.company || "N/A"}</p>
              <p>{job.salary ? `$${job.salary}` : "N/A"}</p>
            </div>
            <div className="col-md-2 col-12 d-flex align-items-center justify-content-end">
              <Button
                disabled
                variant="contained"
                color={getButtonColor(job)}
              >
                {job.jobType === "recruiter" ? getRecruiterStatus(job) : "Pending"}
              </Button>
            </div>
          </div>
        ))}

        {/* Details Dialog */}
        {selectedJob && (
          <Dialog open={Boolean(selectedJob)} onClose={handleCloseDetails}>
            <DialogContent>
              <h5>{selectedJob.title}</h5>
              <p>
                <strong>Company:</strong> {selectedJob.company || "N/A"}
              </p>
              <p>
                <strong>Location:</strong> {selectedJob.location || "N/A"}
              </p>
              <p>
                <strong>Salary:</strong> {selectedJob.salary || "N/A"}
              </p>
              {selectedJob.description && (
                <p>
                  <strong>Description:</strong> {selectedJob.description}
                </p>
              )}
              {selectedJob.skills && (
                <p>
                  <strong>Skills:</strong> {selectedJob.skills}
                </p>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDetails}>Close</Button>
            </DialogActions>
          </Dialog>
        )}
      </div>
    </div>
  );
};

export default AppliedJobListing;
