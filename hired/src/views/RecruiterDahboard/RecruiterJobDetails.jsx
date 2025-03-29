import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { FaEdit, FaTrash, FaUsers, FaCheck, FaTimes, FaFileAlt } from "react-icons/fa";
import Modal from "react-modal";
import "../../styles/RecruiterJobDetails.css";
import JobModal from "./components/RecruieterJobModel";
import DeleteConfirmation from "./components/RecruieterDeleteConfirmation";
import ResumeModal from "./components/ResumeModal";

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
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [selectedResumeURL, setSelectedResumeURL] = useState("");
  const [showContactModal, setShowContactModal] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState("");
  const [showApplicantsModal, setShowApplicantsModal] = useState(false);

  const getToken = () => localStorage.getItem("recruiterToken");

  const getResumeMapping = () => {
    const mapping = {};
    if (job?.applicants) {
      job.applicants.forEach(app => {
        mapping[app.studentId] = app.resumePath;
      });
    }
    return mapping;
  };

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${process.env.REACT_APP_BACK_END_API_URL}/api/recruiter/jobs/${jobId}`,
          { headers: { Authorization: `Bearer ${getToken()}` } }
        );
        setJob(response.data);
        
        if (response.data.applicants?.length > 0) {
          fetchApplicants();
        }
      } catch (err) {
        console.error("Error fetching job details:", err);
        setError("Failed to load job details. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    const fetchApplicants = async () => {
      try {
        setApplicantsLoading(true);
        const response = await axios.get(
          `${process.env.REACT_APP_BACK_END_API_URL}/api/recruiter/jobs/${jobId}/applicants`,
          { headers: { Authorization: `Bearer ${getToken()}` } }
        );
        setApplicants(response.data.applicants);
      } catch (err) {
        console.error("Error fetching applicants:", err);
      } finally {
        setApplicantsLoading(false);
      }
    };

    fetchJobDetails();
  }, [jobId]);

  // Helper to update an applicant's status using the backend endpoint.
  const updateApplicantStatus = async (applicantId, newStatus) => {
    try {
      await axios.put(
        `${process.env.REACT_APP_BACK_END_API_URL}/api/recruiter/jobs/${jobId}/applicants/${applicantId}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );
      // Update the local state for this applicant.
      setApplicants(prev =>
        prev.map(app =>
          app._id === applicantId ? { ...app, status: newStatus } : app
        )
      );
    } catch (err) {
      console.error("Error updating applicant status:", err);
      alert("Failed to update applicant status");
    }
  };

  const handleEditJob = async (updatedJob) => {
    try {
      const response = await axios.put(
        `${process.env.REACT_APP_BACK_END_API_URL}/api/recruiter/jobs/${jobId}`,
        updatedJob,
        { headers: { Authorization: `Bearer ${getToken()}` } }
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
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );
      navigate("/recruiter/jobs");
    } catch (err) {
      console.error("Error deleting job:", err);
      alert("Failed to delete job. Please try again.");
    }
  };

  const openResumeModal = (applicant) => {
    const resumeMapping = getResumeMapping();
    const resumeURL = resumeMapping[applicant._id];
    
    if (!resumeURL) {
      alert("Resume not found for this applicant");
      return;
    }
    
    setSelectedResumeURL(resumeURL);
    setShowResumeModal(true);
  };

  const handleViewResume = (applicant) => {
    const resumeMapping = getResumeMapping();
    const resumeURL = resumeMapping[applicant._id];
    
    if (resumeURL) {
      window.open(resumeURL, "_blank");
    } else {
      alert("Resume not found for this applicant");
    }
  };

  const openContactModal = (email) => {
    setSelectedEmail(email);
    setShowContactModal(true);
  };

  // Accept, Reject, or Revoke (reset) applicant status.
  const handleAccept = (applicantId) => {
    const applicant = applicants.find(app => app._id === applicantId);
    // If pending, accept applicant (status 1); if already accepted, revoke back to pending (status 0)
    if (!applicant.status || applicant.status === 0) {
      updateApplicantStatus(applicantId, 1);
    } else if (applicant.status === 1) {
      updateApplicantStatus(applicantId, 0);
    }
  };

  const handleReject = (applicantId) => {
    const applicant = applicants.find(app => app._id === applicantId);
    // If pending, reject applicant (status 2); if already rejected, revoke back to pending (status 0)
    if (!applicant.status || applicant.status === 0) {
      updateApplicantStatus(applicantId, 2);
    } else if (applicant.status === 2) {
      updateApplicantStatus(applicantId, 0);
    }
  };

  // A helper to determine the CSS class and text for the status badge.
  const getStatusInfo = (status) => {
    if (status === 1) return { text: "Accepted", className: "accepted" };
    if (status === 2) return { text: "Rejected", className: "rejected" };
    return { text: "New", className: "new" };
  };

  if (loading) return <div className="loading-container">Loading job details...</div>;
  if (error || !job) return (
    <div className="error-container">
      <p>{error || "Job not found."}</p>
      <button className="back-button" onClick={() => navigate("/recruiter/jobs")}>
        &larr;
      </button>
    </div>
  );

  return (
    <div className="job-details-page">
      <div className="job-details-header">
        <button className="back-button" onClick={() => navigate("/recruiter/jobs")}>
          &larr;
        </button>
        <div className="custom-job-actions">
          <button className="action-btn edit-btn" onClick={() => setIsEditing(true)}>
            <FaEdit /> Edit
          </button>
          <button className="action-btn delete-btn" onClick={() => setShowDeleteConfirmation(true)}>
            <FaTrash /> Delete
          </button>
        </div>
      </div>

      <div className="job-header">
        <h1>{job.title}</h1>
        <span className={`status-badge ${job.status.toLowerCase()}`}>
          {job.status}
        </span>
      </div>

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

      <div className="job-section">
        <h2>Description</h2>
        <p>{job.description}</p>
      </div>

      {job.requirements && (
        <div className="job-section">
          <h2>Requirements</h2>
          <p>{job.requirements}</p>
        </div>
      )}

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

      {job.isUniversitySpecific && job.selectedUniversities?.length > 0 && (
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

      <div className="job-section applicants-section">
        <div className="applicants-header">
          <h2>Applicants ({applicants.length})</h2>
          {applicants.length > 0 && (
            <button
              className="view-all-btn"
              onClick={() => setShowApplicantsModal(true)}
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
              {applicants.map((applicant, index) => {
                const { text, className } = getStatusInfo(applicant.status);
                return (
                  <div className="applicant-card" key={applicant._id || index}>
                    <div className="applicant-header">
                      <h3>{applicant.name}</h3>
                      <span className={`status-badge ${className}`}>
                        {text}
                      </span>
                    </div>
                    <div className="applicant-meta">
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
                      <button
                        className="view-resume-btn"
                        onClick={() => openResumeModal(applicant)}
                      >
                        View Resume
                      </button>
                      <button
                        className="contact-btn"
                        onClick={() => openContactModal(applicant.email)}
                      >
                        Contact
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="no-applicants">
              No applicants yet for this position.
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {isEditing && (
        <JobModal
          job={job}
          isEditing={true}
          onClose={() => setIsEditing(false)}
          onSave={handleEditJob}
        />
      )}

      {showDeleteConfirmation && (
        <DeleteConfirmation
          onConfirm={handleDeleteJob}
          onCancel={() => setShowDeleteConfirmation(false)}
        />
      )}

      {showResumeModal && (
        <ResumeModal 
          resumeUrl={selectedResumeURL} 
          onClose={() => setShowResumeModal(false)} 
        />
      )}

      {showContactModal && (
        <div className="modal-overlay" onClick={() => setShowContactModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Contact Applicant</h3>
            <p>Email: {selectedEmail}</p>
            <button onClick={() => setShowContactModal(false)}>Close</button>
          </div>
        </div>
      )}

      <Modal
        isOpen={showApplicantsModal}
        onRequestClose={() => setShowApplicantsModal(false)}
        className="applicants-modal"
        overlayClassName="modal-overlay"
      >
        <div className="applicants-modal-content">
          <h3 className="modal-title">
            Applicants for {job.title}
            <button className="close-modal-btn" onClick={() => setShowApplicantsModal(false)}>
              &times;
            </button>
          </h3>

          <div className="applicants-table-container">
            <table className="applicants-table">
              <colgroup>
                <col style={{ width: "5%" }} />
                <col style={{ width: "25%" }} />
                <col style={{ width: "20%" }} />
                <col style={{ width: "50%" }} />
              </colgroup>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Applied Date</th>
                  <th className="actions-header">Actions</th>
                </tr>
              </thead>
              <tbody>
                {applicants.map((applicant, index) => {
                  const { text, className } = getStatusInfo(applicant.status);
                  return (
                    <tr key={applicant._id}>
                      <td>{index + 1}</td>
                      <td className="applicant-name">{applicant.name}</td>
                      <td>
                        {job.applicants.find(
                          (a) => a.studentId === applicant._id
                        )?.appliedAt
                          ? new Date(
                              job.applicants.find(
                                (a) => a.studentId === applicant._id
                              ).appliedAt
                            ).toLocaleDateString()
                          : "N/A"}
                      </td>
                      <td className="actions-cell">
                        <div className="buttons-container">
                          {applicant.status === 1 ? (
                            <>
                              <button
                                className="action-btn accept-btn"
                                onClick={() => handleAccept(applicant._id)}
                              >
                                <FaEdit /> Revoke
                              </button>
                              <button className="action-btn reject-btn" disabled>
                                <FaTimes /> Reject
                              </button>
                            </>
                          ) : applicant.status === 2 ? (
                            <>
                              <button className="action-btn accept-btn" disabled>
                                <FaCheck /> Accept
                              </button>
                              <button
                                className="action-btn reject-btn"
                                onClick={() => handleReject(applicant._id)}
                              >
                                <FaEdit /> Revoke
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                className="action-btn accept-btn"
                                onClick={() => handleAccept(applicant._id)}
                              >
                                <FaCheck /> Accept
                              </button>
                              <button
                                className="action-btn reject-btn"
                                onClick={() => handleReject(applicant._id)}
                              >
                                <FaTimes /> Reject
                              </button>
                            </>
                          )}
                          <button
                            className="action-btn resume-btn"
                            onClick={() => handleViewResume(applicant)}
                          >
                            <FaFileAlt /> Resume
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default RecruiterJobDetailPage;
