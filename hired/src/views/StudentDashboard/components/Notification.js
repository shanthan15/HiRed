import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { CiBellOn } from "react-icons/ci";
import Button from '@mui/material/Button';
import { IoMdNotifications } from "react-icons/io";
const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();
  const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL;

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      
      const studentToken = localStorage.getItem("studentAuthToken");
      const response = await fetch(`${BACK_END_URI}/notifications`, {
    headers: {
    Authorization: `Bearer ${studentToken}`,
    "Content-Type": "application/json",
    },
  });

      const data = await response.json();
      setNotifications(data.notifications);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await axios.put(`${BACK_END_URI}/notifications/${notificationId}/read`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem("studentAuthToken")}` },
      });
      setNotifications(notifications.map((n) =>
        n._id === notificationId ? { ...n, read: true } : n
      ));
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  return (
    <div className="notifications-container">
        <Button className="roundedCircle me-3" style={{
          position:"relative",
          left:"10px",
          top:"14px"
        }} onClick={() => setShowDropdown(!showDropdown)}>
            <IoMdNotifications />
        </Button>

      {showDropdown && (
        <div className="notifications-dropdown">
          {loading ? (
            <p>Loading...</p>
          ) : notifications.length === 0 ? (
            <p>No new notifications</p>
          ) : (
            notifications.map((notification) => (
              <div key={notification._id} className={`notification-item ${notification.read ? "read" : ""}`}>
                <p>{notification.message}</p>
                {!notification.read && (
                  <button onClick={() => markAsRead(notification._id)}>Mark as Read</button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Notifications;
