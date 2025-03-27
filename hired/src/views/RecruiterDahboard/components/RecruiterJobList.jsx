import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// Import modal components
import JobModal from "./RecruieterJobModel";
import DeleteConfirmation from "./RecruieterDeleteConfirmation";
import RecruiterJobForm from "./RecruiterJobForm";

import "../../../styles/RecruiterJobList.css"; // Our custom CSS

const RecruiterJobList = () => {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for search and filtering
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  // State for modal management
  const [selectedJob, setSelectedJob] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [deleteJobId, setDeleteJobId] = useState(null);
  const [showJobForm, setShowJobForm] = useState(false);

  // Token from localStorage
  const getToken = () => localStorage.getItem("recruiterToken");

  // Fetch jobs from API
  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${process.env.REACT_APP_BACK_END_API_URL}/api/recruiter/jobs`,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );
      setJobs(response.data);
      setError(null);
    } catch (err) {
      console.error("Error fetching jobs:", err);
      setError("Failed to load job listings. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  // Load jobs on component mount
  useEffect(() => {
    fetchJobs();
  }, []);

  // Handle job deletion
  const handleDeleteJob = (jobId) => {
    setDeleteJobId(jobId);
  };

  // Confirm deletion
  const confirmDelete = async () => {
    try {
      await axios.delete(
        `${process.env.REACT_APP_BACK_END_API_URL}/api/recruiter/jobs/${deleteJobId}`,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );
      setJobs(jobs.filter((job) => job._id !== deleteJobId));
      setDeleteJobId(null);
    } catch (err) {
      console.error("Error deleting job:", err);
      alert("Failed to delete job. Please try again.");
    }
  };

  // Open job details
  const openJobDetails = (job) => {
    setSelectedJob(job);
    setIsEditing(false);
  };

  // Start editing
  const startEdit = (job) => {
    setSelectedJob(job);
    setIsEditing(true);
  };

  // Handle job edit
  const handleEditJob = async (updatedJob) => {
    try {
      const response = await axios.put(
        `${process.env.REACT_APP_BACK_END_API_URL}/api/recruiter/jobs/${updatedJob._id}`,
        updatedJob,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );
      setJobs(
        jobs.map((job) =>
          job._id === response.data.job._id ? response.data.job : job
        )
      );
      setSelectedJob(null);
      setIsEditing(false);
    } catch (err) {
      console.error("Error updating job:", err);
      alert("Failed to update job. Please try again.");
    }
  };

  // Handle creating a new job
  const handleCreateJob = async (newJob) => {
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BACK_END_API_URL}/api/recruiter/jobs`,
        newJob,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );
      setJobs([response.data.job, ...jobs]);
      setShowJobForm(false);
    } catch (err) {
      console.error("Error creating job:", err);
      alert("Failed to create job. Please try again.");
    }
  };

  // Navigate to job details page
  const navigateToJobDetails = (jobId) => {
    navigate(`/recruiter/jobs/${jobId}`);
  };

  // Filter jobs based on search term and status
  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "All" || job.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="recruiter-job-list-page">
      {/* Header */}
      <div className="header-section">
        <h1>Job Listings</h1>
        <p>
          Manage your current job postings and view applicant statistics
        </p>
      </div>

      {/* Search & Filter */}
      <div className="search-filter-section">
        <div className="search-container">
          <input
            type="text"
            placeholder="Search jobs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-container">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Closed">Closed</option>
          </select>
        </div>
        <button
          className="create-job-btn"
          onClick={() => setShowJobForm(true)}
        >
          + Post New Job
        </button>
      </div>

      {/* Main Table */}
      {loading ? (
        <div className="loading-overlay">
          <p>Loading job listings...</p>
        </div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <table className="job-table">
          <thead>
            <tr>
              <th>Job Title</th>
              <th>Location</th>
              <th>Type</th>
              <th>Applicants</th>
              <th>Posted On</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredJobs.length === 0 ? (
              <tr>
                <td colSpan="6" className="no-jobs">
                  No job listings found matching your criteria.
                </td>
              </tr>
            ) : (
              filteredJobs.map((job) => (
                <tr
                  key={job._id}
                  onClick={() => navigateToJobDetails(job._id)}
                  className="job-row"
                >
                  <td>{job.title}</td>
                  <td>{job.location}</td>
                  <td>{job.type}</td>
                  <td>{job.applicantCount}</td>
                  <td>{new Date(job.posted).toLocaleDateString()}</td>
                  <td>
                    <span
                      className={`status-badge ${job.status.toLowerCase()}`}
                    >
                      {job.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}

      {/* Modals */}
      {selectedJob && (
        <JobModal
          job={selectedJob}
          isEditing={isEditing}
          onClose={() => {
            setSelectedJob(null);
            setIsEditing(false);
          }}
          onSave={handleEditJob}
        />
      )}

      {showJobForm && (
        <RecruiterJobForm
          onClose={() => setShowJobForm(false)}
          onSave={handleCreateJob}
        />
      )}

      {deleteJobId && (
        <DeleteConfirmation
          onConfirm={confirmDelete}
          onCancel={() => setDeleteJobId(null)}
        />
      )}
    </div>
  );
};

export default RecruiterJobList;
