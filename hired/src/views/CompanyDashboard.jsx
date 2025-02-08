import { useEffect, useState } from "react";
import Modal from "react-modal";
import "../styles/Dashboard.css";
import jobsData from "../assets/job.json";
import resume from "../assets/resume.pdf";
import { FaCheck, FaTimes, FaFileAlt } from "react-icons/fa";

const CompanyDashboard = () => {
  const [jobPosts, setJobPosts] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [modalIsOpen, setModalIsOpen] = useState(false);

  useEffect(() => {
    setJobPosts(jobsData);
  }, []);

  const openModal = (jobId) => {
    const job = jobPosts.find((job) => job.jobId === jobId);
    if (job) {
      setApplicants(job.studentsApplied);
      setSelectedJob(job);
      setModalIsOpen(true);
    }
  };

  const closeModal = () => {
    setModalIsOpen(false);
    setSelectedJob(null);
    setApplicants([]);
  };

  const handleAccept = (applicantId) => {
    // Handle accept logic
  };

  const handleReject = (applicantId) => {
    // Handle reject logic
  };

  const handleViewResume = () => {
    window.open(resume, "_blank");
  };

  return (
    <div className="app-container">
      <div className="sidebar">
        <h2 className="border-bottom p-4 text-white">Hiring Dashboard</h2>
        <nav>
          <ul>
            <li>
              <a href="/company" className="active">
                Company
              </a>
            </li>
            <li>
              <a
                href="/logout"
                onClick={() => localStorage.removeItem("token")}
              >
                <i className="fas fa-sign-out-alt"></i> Logout
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="dashboard-content">
        <div className="search-section mb-4">
          <div className="search-container">
            <input
              type="text"
              placeholder="Search job posts..."
              className="form-control"
            />
          </div>
        </div>

        <div className="jobs-container pt-4">
          <div className="job-list-scroll">
            <ul>
              {jobPosts.map((job) => (
                <li key={job.jobId} className="job-item">
                  <div>
                    <h3 className="job-title">{job.title}</h3>
                    <p className="job-subtitle">{job.description}</p>
                  </div>
                  <button
                    className="view-applicants-btn"
                    onClick={() => openModal(job.jobId)}
                  >
                    View Applicants
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <Modal
          isOpen={modalIsOpen}
          onRequestClose={closeModal}
          className="job-modal"
          overlayClassName="modal-overlay"
        >
          <div className="job-modal-content">
            <h3 className="modal-title text-center py-3">
              Applicants for Job {selectedJob?.title}
            </h3>
            <table className="table text-center">
              <thead className="table-light">
                <tr>
                  <th></th>
                  <th>Name</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applicants.map((applicant, index) => (
                  <tr key={applicant.studentId}>
                    <td>{index + 1}</td>
                    <td className="applicant-name">{applicant.name}</td>
                    <td className="applicant-actions">
                      <button
                        className="btn btn-success"
                        onClick={() => handleAccept(applicant.studentId)}
                      >
                        <FaCheck /> Accept
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleReject(applicant.studentId)}
                      >
                        <FaTimes /> Reject
                      </button>
                      <button
                        className="btn btn-primary"
                        onClick={handleViewResume}
                      >
                        <FaFileAlt /> Resume
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button className="close-modal-btn" onClick={closeModal}>
              Close
            </button>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default CompanyDashboard;
