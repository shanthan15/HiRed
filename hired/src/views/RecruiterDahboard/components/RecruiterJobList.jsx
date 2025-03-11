import React, { useState } from "react";
import { FaEdit, FaTrash, FaEye } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

// Import the modal components
import JobModal from "./RecruieterJobModel";
import DeleteConfirmation from "./RecruieterDeleteConfirmation";
import RecruiterJobForm from "./RecruiterJobForm";

const RecruiterJobList = () => {
  const navigate = useNavigate();
  
  const [jobs, setJobs] = useState([
    {
      id: 1,
      title: "Software Engineer",
      company: "TechCorp",
      location: "Remote",
      type: "Full-time",
      applicants: 24,
      posted: "2025-03-01",
      status: "Active",
      skills: "React, JavaScript, Node.js",
      description: "We are looking for a software engineer to join our team.",
      salary: "$80,000 - $120,000",
      isUniversitySpecific: false,
      selectedUniversities: []
    },
    {
      id: 2,
      title: "Product Manager",
      company: "TechCorp",
      location: "New York, NY",
      type: "Full-time",
      applicants: 18,
      posted: "2025-03-02",
      status: "Active",
      skills: "Agile, Scrum, Product Strategy",
      description: "Experienced product manager needed for our growing team.",
      salary: "$90,000 - $130,000",
      isUniversitySpecific: false,
      selectedUniversities: []
    },
    {
      id: 3,
      title: "UX Designer",
      company: "TechCorp",
      location: "San Francisco, CA",
      type: "Contract",
      applicants: 12,
      posted: "2025-03-03",
      status: "Active",
      skills: "Figma, UI/UX, User Research",
      description: "Design intuitive interfaces for our web and mobile applications.",
      salary: "$70,000 - $110,000",
      isUniversitySpecific: false,
      selectedUniversities: []
    },
  ]);

  // State for search and filtering
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  
  // State for modal management
  const [selectedJob, setSelectedJob] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [deleteJobId, setDeleteJobId] = useState(null);
  const [showJobForm, setShowJobForm] = useState(false);

  // Function to handle job deletion
  const handleDeleteJob = (jobId) => {
    setDeleteJobId(jobId);
  };

  // Function to confirm deletion
  const confirmDelete = () => {
    setJobs(jobs.filter(job => job.id !== deleteJobId));
    setDeleteJobId(null);
  };

  // Function to open job details
  const openJobDetails = (job) => {
    setSelectedJob(job);
    setIsEditing(false);
  };

  // Function to start editing
  const startEdit = (job) => {
    setSelectedJob(job);
    setIsEditing(true);
  };

  // Function to handle job edit
  const handleEditJob = (updatedJob) => {
    setJobs(jobs.map(job => job.id === updatedJob.id ? updatedJob : job));
    setSelectedJob(null);
    setIsEditing(false);
  };

  // Function to handle creating a new job
  const handleCreateJob = (newJob) => {
    setJobs([newJob, ...jobs]);
    setShowJobForm(false);
  };

  // Function to handle navigation to job details page
  const navigateToJobDetails = (jobId) => {
    navigate(`/recruiter/jobs/${jobId}`);
  };

  // Filter jobs based on search term and status
  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        job.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === "All" || job.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div>
      <div className="dashboard-header">
        <h1>Job Listings</h1>
        <p>Manage your current job postings and view applicant statistics</p>
      </div>

      <div className="search-filter-container">
        <div className="search-container">
          <input
            type="text"
            placeholder="Search jobs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-container">
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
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

      <div className="job-list">
        <div className="job-list-header">
          <div className="job-title">Job Title</div>
          <div className="job-location">Location</div>
          <div className="job-type">Type</div>
          <div className="job-applicants">Applicants</div>
          <div className="job-posted">Posted On</div>
          <div className="job-status">Status</div>
          <div className="job-actions">Actions</div>
        </div>
        
        {filteredJobs.length === 0 ? (
          <div className="no-jobs">No job listings found matching your criteria.</div>
        ) : (
          filteredJobs.map((job) => (
            <div 
              className="job-item" 
              key={job.id}
              onClick={() => navigateToJobDetails(job.id)}
              style={{ cursor: 'pointer' }}
            >
              <div className="job-title">{job.title}</div>
              <div className="job-location">{job.location}</div>
              <div className="job-type">{job.type}</div>
              <div className="job-applicants">{job.applicants}</div>
              <div className="job-posted">{new Date(job.posted).toLocaleDateString()}</div>
              <div className="job-status">
                <span className={`status-badge ${job.status.toLowerCase()}`}>
                  {job.status}
                </span>
              </div>
              <div className="job-actions" onClick={(e) => e.stopPropagation()}>
                <button 
                  className="action-btn view-btn" 
                  title="View Applicants"
                  onClick={() => openJobDetails(job)}
                >
                  <FaEye />
                </button>
                <button 
                  className="action-btn edit-btn" 
                  title="Edit Job"
                  onClick={() => startEdit(job)}
                >
                  <FaEdit />
                </button>
                <button 
                  className="action-btn delete-btn" 
                  title="Delete Job"
                  onClick={() => handleDeleteJob(job.id)}
                >
                  <FaTrash />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Job Details/Edit Modal */}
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

      {/* New Job Form Modal */}
      {showJobForm && (
        <RecruiterJobForm
          onClose={() => setShowJobForm(false)}
          onSave={handleCreateJob}
        />
      )}

      {/* Delete Confirmation Modal */}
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