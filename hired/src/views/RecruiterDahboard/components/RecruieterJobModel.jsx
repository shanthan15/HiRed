import React, { useState, useEffect } from "react";
import { FaSave, FaTimes } from "react-icons/fa";

const JobModal = ({ job, isEditing, onClose, onSave }) => {
  const [editData, setEditData] = useState(job);

  useEffect(() => {
    setEditData(job);
  }, [job]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(editData);
  };

  return (
    <div className="modal-overlay">
      <div className="job-modal">
        <div className="job-modal-content">
          <h3>{isEditing ? "Edit Job" : "Job Details"}</h3>
          {isEditing ? (
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Job Title:</label>
                <input
                  type="text"
                  name="title"
                  className="form-control"
                  value={editData.title}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Company:</label>
                <input
                  type="text"
                  name="company"
                  className="form-control"
                  value={editData.company}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Required Skills:</label>
                <input
                  type="text"
                  name="skills"
                  className="form-control"
                  value={editData.skills}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Salary Range:</label>
                <input
                  type="text"
                  name="salary"
                  className="form-control"
                  value={editData.salary}
                  onChange={handleChange}
                  placeholder="e.g., $50,000 - $70,000"
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Job Description:</label>
                <textarea
                  name="description"
                  className="form-control"
                  value={editData.description}
                  onChange={handleChange}
                  rows="4"
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Location:</label>
                <input
                  type="text"
                  name="location"
                  className="form-control"
                  value={editData.location}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Job Type:</label>
                <select
                  name="type"
                  className="form-control"
                  value={editData.type}
                  onChange={handleChange}
                  required
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label">Status:</label>
                <select
                  name="status"
                  className="form-control"
                  value={editData.status}
                  onChange={handleChange}
                  required
                >
                  <option value="Active">Active</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
              <div className="modal-buttons">
                <button type="submit" className="btn btn-success">
                  <FaSave /> Save
                </button>
                <button type="button" className="btn btn-secondary" onClick={onClose}>
                  <FaTimes /> Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="job-details">
              <p><strong>Title:</strong> {job.title}</p>
              <p><strong>Company:</strong> {job.company}</p>
              <p><strong>Required Skills:</strong> {job.skills}</p>
              <p><strong>Location:</strong> {job.location}</p>
              <p><strong>Type:</strong> {job.type}</p>
              <p><strong>Status:</strong> {job.status}</p>
              <p><strong>Applicants:</strong> {job.applicants}</p>
              <p><strong>Posted On:</strong> {new Date(job.posted).toLocaleDateString()}</p>
              <p><strong>Salary Range:</strong> {job.salary}</p>
              <p><strong>Description:</strong></p>
              <p className="job-description">{job.description}</p>
              <div className="modal-buttons">
                <button className="btn btn-secondary" onClick={onClose}>
                  <FaTimes /> Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobModal;