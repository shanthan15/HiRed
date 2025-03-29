import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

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
      // const response = await axios.get("http://localhost:3001/notifications", {
      //   headers: { Authorization: `Bearer ${localStorage.getItem("studentAuthToken")}` },
      // });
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

  // const handleNotificationClick = (notification) => {
  //   if (notification.job) {
  //       onNotificationClick(notification.job); // Open the job details popup
  //   }
  // };

  // return (
  //   <div className="notifications-dropdown">
  //     {notifications.length === 0 ? (
  //       <p>No notifications</p>
  //     ) : (
  //       notifications.map((notification) => (
  //         <div
  //           key={notification._id}
  //           className={`notification-item ${notification.read ? "read" : ""}`}
  //           onClick={() => handleNotificationClick(notification)}
  //         >
  //           <p>{notification.message}</p>
  //           <button onClick={(e) => {
  //             e.stopPropagation(); // Prevent redirect when clicking mark as read
  //             markAsRead(notification._id);
  //           }}>
  //             Mark as Read
  //           </button>
  //         </div>
  //       ))
  //     )}
  //   </div>
  // );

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
      <button className="bell-icon" onClick={() => setShowDropdown(!showDropdown)}>
        🔔
      </button>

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
