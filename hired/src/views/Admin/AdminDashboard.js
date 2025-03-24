import React, { useState } from "react";
import AdminSidebar from "./components/AdminSidebar";
import Header from "./components/AdminHeader";
import RegisteredUniversities from "./components/RegisteredUniversities";
// import JobListing from "./components/JobLIsting";
import '../../styles/StudentDashboard.css';

const AdminDashboard = () => {
  return (
    <div className="student-dashboard">
    <div className="header-container" style={{ position: 'relative' }}>
      <Header />
    </div>

    <div className="main d-flex container-fluid">
      <div className="sidebarWrapper">
        <AdminSidebar />
      </div>
    </div>

    <RegisteredUniversities />
  </div>
  );
};

export default AdminDashboard;