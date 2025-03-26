import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { FaEdit, FaTrash, FaUsers } from "react-icons/fa";
import "../../styles/RecruiterJobDetails.css"; 

// Import your modal components
import JobModal from "./components/RecruieterJobModel";
import DeleteConfirmation from "./components/RecruieterDeleteConfirmation";

const RecruiterJobDetailPage = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applicantsLoading, setApplicantsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);

  const getToken = () => localStorage.getItem("recruiterToken");

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${process.env.REACT_APP_BACK_END_API_URL}/api/recruiter/jobs/${jobId}`,
          {
            headers: {
              Authorization: `Bearer ${getToken()}`
            }
          }
        );
        setJob(response.data);
        setError(null);
        
        // If job has applicants, fetch their detailed information
        if (response.data.applicants && response.data.applicants.length > 0) {
          fetchApplicants(response.data.applicants);
        }
      } catch (err) {
        console.error("Error fetching job details:", err);
        setError("Failed to load job details. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchJobDetails();
  }, [jobId]);

  // Modified fetchApplicants function: extract student IDs before calling the API
  const fetchApplicants = async (jobApplicants) => {
    try {
      setApplicantsLoading(true);
      // Extract student IDs from the job's applicants array
      const studentIds = jobApplicants.map(app => app.studentId);
      const response = await axios.get(
        `${process.env.REACT_APP_BACK_END_API_URL}/api/recruiter/jobs/${jobId}/applicants`,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`
          },
          // Optionally, you can pass the studentIds as query parameters if needed by your backend
          // params: { ids: studentIds.join(",") }
        }
      );
      setApplicants(response.data.applicants);
    } catch (err) {
      console.error("Error fetching applicants:", err);
      // Fallback UI for applicants could be implemented here if needed
    } finally {
      setApplicantsLoading(false);
    }
  };

  const handleEditJob = async (updatedJob) => {
    try {
      const response = await axios.put(
        `${process.env.REACT_APP_BACK_END_API_URL}/api/recruiter/jobs/${jobId}`,
        updatedJob,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`
          }
        }
      );
      setJob(response.data.job);
      setIsEditing(false);
    } catch (err) {
      console.error("Error updating job:", err);
      alert("Failed to update job. Please try again.");
    }
  };

  const handleDeleteJob = async () => {
    try {
      await axios.delete(
        `${process.env.REACT_APP_BACK_END_API_URL}/api/recruiter/jobs/${jobId}`,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`
          }
        }
      );
      navigate("/recruiter/jobs");
    } catch (err) {
      console.error("Error deleting job:", err);
      alert("Failed to delete job. Please try again.");
    }
  };

  const handleViewAllApplicants = () => {
    navigate(`/company/`);
  };

  if (loading) {
    return <div className="loading-container">Loading job details...</div>;
  }

  if (error || !job) {
    return (
      <div className="error-container">
        <p>{error || "Job not found."}</p>
        <button className="back-button" onClick={() => navigate("/recruiter/jobs")}>
          &larr;
        </button>
      </div>
    );
  }

  return (
    <div className="job-details-page">
      {/* Header: back arrow on left, custom action buttons container on right */}
      <div className="job-details-header">
        <button className="back-button" onClick={() => navigate("/recruiter/jobs")}>
          &larr;
        </button>
        <div className="custom-job-actions">
          <button className="action-btn edit-btn" title="Edit Job" onClick={() => setIsEditing(true)}>
            <FaEdit />
            Edit
          </button>
          <button className="action-btn delete-btn" title="Delete Job" onClick={() => setShowDeleteConfirmation(true)}>
            <FaTrash />
            Delete
          </button>
        </div>
      </div>

      {/* Job Title & Status */}
      <div className="job-header">
        <h1>{job.title}</h1>
        <span className={`status-badge ${job.status.toLowerCase()}`}>
          {job.status}
        </span>
      </div>

      {/* Job Meta Info */}
      <div className="job-meta">
        <div className="meta-item">
          <span className="meta-label">Company:</span>
          <span className="meta-value">{job.company}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Location:</span>
          <span className="meta-value">{job.location}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Type:</span>
          <span className="meta-value">{job.type}</span>
        </div>
        {job.salary && (
          <div className="meta-item">
            <span className="meta-label">Salary:</span>
            <span className="meta-value">{job.salary}</span>
          </div>
        )}
        <div className="meta-item">
          <span className="meta-label">Posted:</span>
          <span className="meta-value">
            {new Date(job.createdAt || job.posted).toLocaleDateString()}
          </span>
        </div>
      </div>

      {/* Description */}
      <div className="job-section">
        <h2>Description</h2>
        <p>{job.description}</p>
      </div>

      {/* Requirements (if any) */}
      {job.requirements && (
        <div className="job-section">
          <h2>Requirements</h2>
          <p>{job.requirements}</p>
        </div>
      )}

      {/* Skills */}
      {job.skills && (
        <div className="job-section">
          <h2>Skills</h2>
          <div className="skills-list">
            {job.skills.split(",").map((skill, index) => (
              <span className="skill-tag" key={index}>
                {skill.trim()}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Target Universities (if applicable) */}
      {job.isUniversitySpecific && job.selectedUniversities && job.selectedUniversities.length > 0 && (
        <div className="job-section">
          <h2>Target Universities</h2>
          <div className="university-list">
            {job.selectedUniversities.map((uni, index) => (
              <span className="university-tag" key={index}>
                {uni.name || uni}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Applicants Section */}
      <div className="job-section applicants-section">
        <div className="applicants-header">
          <h2>Applicants ({applicants.length})</h2>
          {applicants.length > 0 && (
            <button 
              className="view-all-btn" 
              onClick={handleViewAllApplicants}
              title="View All Applicants"
            >
              <FaUsers /> View All
            </button>
          )}
        </div>
        
        <div className="applicants-container">
          {applicantsLoading ? (
            <div className="loading-applicants">Loading applicants...</div>
          ) : applicants.length > 0 ? (
            <div className="applicants-list">
              {applicants.map((applicant, index) => (
                <div className="applicant-card" key={applicant._id || index}>
                  <div className="applicant-header">
                    <h3>{applicant.name}</h3>
                    <span className={`status-badge ${(applicant.status || "new").toLowerCase()}`}>
                      {applicant.status || "New"}
                    </span>
                  </div>
                  <div className="applicant-meta">
                    <div className="applicant-meta-item">
                      <span className="meta-label">Email:</span>
                      <span className="meta-value">{applicant.email}</span>
                    </div>
                    {applicant.phone && (
                      <div className="applicant-meta-item">
                        <span className="meta-label">Phone:</span>
                        <span className="meta-value">{applicant.phone}</span>
                      </div>
                    )}
                    {applicant.university && (
                      <div className="applicant-meta-item">
                        <span className="meta-label">University:</span>
                        <span className="meta-value">{applicant.university}</span>
                      </div>
                    )}
                    {applicant.appliedAt && (
                      <div className="applicant-meta-item">
                        <span className="meta-label">Applied:</span>
                        <span className="meta-value">
                          {new Date(applicant.appliedAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="applicant-actions">
                    <button className="view-resume-btn">View Resume</button>
                    <button className="contact-btn">Contact</button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-applicants">
              No applicants yet for this position.
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {isEditing && (
        <JobModal
          job={job}
          isEditing={true}
          onClose={() => setIsEditing(false)}
          onSave={handleEditJob}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirmation && (
        <DeleteConfirmation
          onConfirm={handleDeleteJob}
          onCancel={() => setShowDeleteConfirmation(false)}
        />
      )}
    </div>
  );
};

export default RecruiterJobDetailPage;
