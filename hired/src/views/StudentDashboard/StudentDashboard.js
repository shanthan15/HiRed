import React, { useState } from "react";
import StudentSidebar from "./components/StudentSidebar";
import Header from "./components/Header";
import JobListing from "./components/JobLIsting";
import Notifications from "./components/Notification";
import '../../styles/StudentDashboard.css';

const StudentDashboard = () => {
  const [selectedJobId, setSelectedJobId] = useState(null);

  const handleNotificationClick = (jobId) => {
    console.log("StudentDashboard received jobId:", jobId);
    setSelectedJobId(jobId);
  };

  return (
    <div className="student-dashboard">
      <div className="header-container" style={{ position: 'relative' }}>
        <Header />
        <div className="bell-icon-wrapper">
          <Notifications/>
        </div>
      </div>

      <div className="main d-flex container-fluid">
        <div className="sidebarWrapper">
          <StudentSidebar />
        </div>
      </div>

      {/* Don't use the curly braces around selectedJobId - it creates an object */}
      <JobListing selectedJobId={selectedJobId} />
    </div>
  );
};

export default StudentDashboard;