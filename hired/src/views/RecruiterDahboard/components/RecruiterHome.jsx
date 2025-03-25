import React from "react";
import { FaUniversity, FaBriefcase, FaUserGraduate, FaRegClock } from "react-icons/fa";

const RecruiterHome = () => {
  // Mock statistics data
  const stats = {
    accessedUniversities: 4,
    activeJobs: 12,
    applicants: 87,
    pendingRequests: 2
  };

  // Mock recent applications
  const recentApplications = [
    { id: 1, name: "Alex Johnson", university: "Stanford University", position: "Software Engineer", date: "2025-03-08" },
    { id: 2, name: "Jessica Lee", university: "Carnegie Mellon", position: "Product Manager", date: "2025-03-07" },
    { id: 3, name: "Michael Chen", university: "UC Berkeley", position: "Data Scientist", date: "2025-03-06" },
    { id: 4, name: "Sarah Williams", university: "MIT", position: "UX Designer", date: "2025-03-05" }
  ];

  return (
    <div>
      <div className="dashboard-header">
        <h1>Recruiter Dashboard</h1>
        <p>Monitor your recruitment activities and university connections</p>
      </div>

      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-icon">
            <FaUniversity />
          </div>
          <div className="stat-content">
            <h3>{stats.accessedUniversities}</h3>
            <p>Connected Universities</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <FaBriefcase />
          </div>
          <div className="stat-content">
            <h3>{stats.activeJobs}</h3>
            <p>Active Job Listings</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <FaUserGraduate />
          </div>
          <div className="stat-content">
            <h3>{stats.applicants}</h3>
            <p>Total Applicants</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <FaRegClock />
          </div>
          <div className="stat-content">
            <h3>{stats.pendingRequests}</h3>
            <p>Pending Access Requests</p>
          </div>
        </div>
      </div>

      <div className="recent-applications">
        <h2>Recent Applications</h2>
        <div className="applications-list">
          <div className="applications-header">
            <div>Applicant</div>
            <div>University</div>
            <div>Position</div>
            <div>Date</div>
          </div>
          
          {recentApplications.map(app => (
            <div className="application-item" key={app.id}>
              <div>{app.name}</div>
              <div>{app.university}</div>
              <div>{app.position}</div>
              <div>{new Date(app.date).toLocaleDateString()}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RecruiterHome;