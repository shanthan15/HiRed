// import React, { useState, useEffect, useRef } from 'react';
// import Notifications from './Notification';
// import '../../../styles/BellIcon.css'; // Corrected path
// import axios from 'axios';

// function BellIcon() {
//   const [isOpen, setIsOpen] = useState(false);
//   const [notifications, setNotifications] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [page, setPage] = useState(1);
//   const [hasMore, setHasMore] = useState(true);

//   const API_BASE_URL = 'http://localhost:3001';
//   const bellIconRef = useRef(null);


//   useEffect(() => {
//     if (isOpen) {
//       fetchNotifications();
//     }
//   }, [isOpen, page]);

//   useEffect(() => {
//     function handleClickOutside(event) {
//       if (bellIconRef.current && !bellIconRef.current.contains(event.target)) {
//         setIsOpen(false);
//       }
//     }

//     document.addEventListener("mousedown", handleClickOutside);
//     return () => {
//       document.removeEventListener("mousedown", handleClickOutside);
//     };
//   }, [bellIconRef]);


//   const fetchNotifications = async () => {
//     setLoading(true);
//     setError(null);

//     try {
//       const token = localStorage.getItem('token'); // Directly get token
//       const response = await axios.get(`${API_BASE_URL}/notifications?page=${page}&limit=10`, { // Added pagination
//         headers: {
//           Authorization: `Bearer ${token}`
//         }
//       });

//       if (response.status !== 200) {
//         throw new Error(`HTTP error! Status: ${response.status}`);
//       }

//       setNotifications(prevNotifications => [...prevNotifications, ...response.data.notifications]);  // Append new notifications
//       setHasMore(response.data.notifications.length === 10); // Update hasMore based on response length.  Adjust '10' based on your limit.

//     } catch (error) {
//       console.error('Error fetching notifications:', error);
//       setError(error.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const toggleNotifications = () => {
//     setIsOpen(!isOpen);
//     if (!isOpen && notifications.length === 0) { //only fetch on first open
//         setPage(1);
//         setNotifications([])
//         fetchNotifications();

//     }
//   };

//   const handleLoadMore = () => {
//     if (hasMore && !loading) {
//       setPage(prevPage => prevPage + 1);
//     }
//   };

//     const markAsRead = async (notificationId) => {
//     try {
//       const token = localStorage.getItem('token');
//       const response = await axios.put(`${API_BASE_URL}/notifications/${notificationId}/read`, {}, { // Empty body for PUT
//         headers: {
//           Authorization: `Bearer ${token}`,
//           'Content-Type': 'application/json' // Important for PUT requests
//         }
//       });

//       if (response.status !== 200) {
//         throw new Error(`HTTP error! Status: ${response.status}`);
//       }

//       // Update the state
//       setNotifications(prevNotifications =>
//         prevNotifications.map(notification =>
//           notification._id === notificationId ? { ...notification, read: true } : notification
//         )
//       );

//     } catch (error) {
//       console.error('Error marking notification as read:', error);
//       setError(error.message);
//     }
//   };

//   return (
//     <div className="bell-icon-container" ref={bellIconRef}>
//       <button className="bell-icon-button" onClick={toggleNotifications}>
//         🔔
//       </button>

//       {isOpen && (
//         <div className="notifications-dropdown">
//           {loading && <div>Loading notifications...</div>}
//           {error && <div>Error: {error}</div>}
//           {!loading && !error && (
//             <>
//               <Notifications notifications={notifications} />
//               {hasMore && (
//                 <button onClick={handleLoadMore} disabled={loading}>
//                   {loading ? 'Loading more...' : 'Load More'}
//                 </button>
//               )}
//               {!hasMore && notifications.length > 0 && <div>No more notifications</div>}
//                {notifications.length === 0 && !loading && !error && <div>No notifications found.</div>}
//                {notifications.length > 0 &&  notifications.map(notification => (
//                   !notification.read && (
//                   <button onClick={() => markAsRead(notification._id)}>Mark as Read</button>
//                    )
//                ))}
//             </>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }

// export default BellIcon;