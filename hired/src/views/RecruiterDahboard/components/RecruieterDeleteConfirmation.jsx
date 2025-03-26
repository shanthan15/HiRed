import React from "react";

const DeleteConfirmation = ({ onConfirm, onCancel }) => {
  return (
    <>
      <div className="delete-modal-overlay"></div>
      <div className="delete-modal">
        <div className="delete-modal-content">
          <h3>Delete Job</h3>
          <p>Are you sure you want to delete this job listing?</p>
          <div className="delete-modal-buttons">
            <button className="btn btn-danger me-2" onClick={onConfirm}>
              Delete
            </button>
            <button className="btn btn-secondary" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default DeleteConfirmation;