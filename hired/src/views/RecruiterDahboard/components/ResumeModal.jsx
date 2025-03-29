import React from "react";
import PropTypes from "prop-types";
import "../../../styles/ResumeModal.css"; // Create or update this file for custom styling

const ResumeModal = ({ resumeUrl, onClose }) => {
  if (!resumeUrl) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content-recruiter" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Resume Viewer</h3>
          <button className="close-btn" onClick={onClose}>
            &times;
          </button>
        </div>
        <div className="modal-body">
          <iframe
            src={resumeUrl}
            title="Resume PDF"
            width="100%"
            height="600px"
            frameBorder="0"
          />
        </div>
      </div>
    </div>
  );
};

ResumeModal.propTypes = {
  resumeUrl: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default ResumeModal;
