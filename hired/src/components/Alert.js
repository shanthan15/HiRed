// src/Alert.js
import React from 'react';
import alertStyles from '../styles/Alert.module.css';

const Alert = ({ message, type, onClose }) => {
    if (!message) return null; // Do not display the alert when there is no message
    return (
      <div className={`${alertStyles["alert-container"]} ${type === 'success' ? alertStyles["success"] : type === 'error' ? alertStyles["error"] : ''}`}>
        <div className={alertStyles["alert-content"]}>
          <p>{message}</p>
          <button className={alertStyles["close-button"]} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    );
};

export default Alert;