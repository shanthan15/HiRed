import React, { useState } from "react";
import { FaEdit, FaTrash, FaEye, FaSearch } from "react-icons/fa";
import DeleteConfirmation from "./components/DeleteConfirmation/DeleteConfirmation";
import JobModal from "./components/JobModal/JobModal";

const JobList = ({ jobs, setJobs }) => {
  const [deleteJobId, setDeleteJobId] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchCategory, setSearchCategory] = useState("all");

  const handleDelete = (id) => {
    setJobs((prevJobs) => prevJobs.filter((job) => job.id !== id));
    setDeleteJobId(null);
  };

  const handleEdit = (updatedJob) => {
    setJobs((prevJobs) =>
      prevJobs.map((job) =>
        job.id === updatedJob.id ? updatedJob : job
      )
    );
    setSelectedJob(null);
    setIsEditing(false);
  };

  const openJobDetails = (job) => {
    setSelectedJob(job);
    setIsEditing(false);
  };

  const startEdit = (job) => {
    setSelectedJob(job);
    setIsEditing(true);
  };

  const filteredJobs = jobs.filter((job) => {
    const searchLower = searchTerm.toLowerCase();
    
    switch (searchCategory) {
      case "title":
        return job.title.toLowerCase().includes(searchLower);
      case "company":
        return job.company.toLowerCase().includes(searchLower);
      case "location":
        return job.location.toLowerCase().includes(searchLower);
      case "salary":
        return job.salary.toLowerCase().includes(searchLower);
      default:
        return (
          job.title.toLowerCase().includes(searchLower) ||
          job.company.toLowerCase().includes(searchLower) ||
          job.location.toLowerCase().includes(searchLower) ||
          job.salary.toLowerCase().includes(searchLower)
        );
    }
  });

  return (
    <div className="page">
      <h2>Job List</h2>
      
      {/* Search Section */}
      <div className="search-section mb-4">
        <div className="search-container">
          <div className="input-group">
            <input
              type="text"
              className="form-control"
              placeholder="Search jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
                className="form-select"
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                style={{ maxWidth: '150px' }}
                >
                <option value="all">All</option>
                <option value="title">Job Title</option>
                <option value="company">Company</option>
                <option value="location">Location</option>
                <option value="salary">Salary</option>
            </select>
            <span className="input-group-text">
              <FaSearch />
            </span>
          </div>
        </div>
      </div>

      {/* Scrollable Job List */}
      <div className="jobs-container">
        <ul className="list-unstyled job-list-scroll">
          {filteredJobs.map((job) => (
            <li key={job.id} className="job-item">
              <span>
                <div className="job-title">{job.title}</div>
                <div className="job-subtitle">
                {job.company} - {job.location}
                {job.salary && <span className="ms-2">| {job.salary}</span>}
                </div>
            </span>
              <div>
                <button
                  className="btn btn-info btn-sm me-2"
                  onClick={() => openJobDetails(job)}
                >
                  <FaEye /> View
                </button>
                <button
                  className="btn btn-warning btn-sm me-2"
                  onClick={() => startEdit(job)}
                >
                  <FaEdit /> Edit
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => setDeleteJobId(job.id)}
                >
                  <FaTrash /> Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {selectedJob && (
        <JobModal
          job={selectedJob}
          isEditing={isEditing}
          onClose={() => {
            setSelectedJob(null);
            setIsEditing(false);
          }}
          onSave={handleEdit}
        />
      )}

      {deleteJobId && (
        <DeleteConfirmation
          onConfirm={() => handleDelete(deleteJobId)}
          onCancel={() => setDeleteJobId(null)}
        />
      )}
    </div>
  );
};

export default JobList;
