import React, { useState, useEffect } from "react";
import { FaUniversity, FaBriefcase, FaUserGraduate, FaRegClock, FaSyncAlt } from "react-icons/fa";
import axios from "axios";
import '../../../styles/RecruiterDashboard.css'

const RecruiterHome = () => {
  // State for dashboard stats
  const [stats, setStats] = useState({
    accessedUniversities: 0,
    activeJobs: 0,
    applicants: 0, // Changed from hardcoded 87 to dynamic value
    pendingRequests: 0
  });
  
  // Keep the mock recent applications as requested
  const recentApplications = [
    { id: 1, name: "Alex Johnson", university: "Stanford University", position: "Software Engineer", date: "2025-03-08" },
    { id: 2, name: "Jessica Lee", university: "Carnegie Mellon", position: "Product Manager", date: "2025-03-07" },
    { id: 3, name: "Michael Chen", university: "UC Berkeley", position: "Data Scientist", date: "2025-03-06" },
    { id: 4, name: "Sarah Williams", university: "MIT", position: "UX Designer", date: "2025-03-05" }
  ];

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Get token from localStorage
  const token = localStorage.getItem("recruiterToken");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch data in parallel
        const [universityAccessRes, jobsRes] = await Promise.all([
          // Get university access requests
          axios.get(`${process.env.REACT_APP_BACK_END_API_URL}/api/access-requests`, {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }),
          // Get recruiter jobs
          axios.get(`${process.env.REACT_APP_BACK_END_API_URL}/api/recruiter/jobs`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          })
        ]);

        // Calculate statistics
        const approvedUniversities = universityAccessRes.data.filter(request => 
          request.status === 1 // Assuming 1 is approved status based on your UniversityAccess.jsx
        ).length;
        
        const pendingRequests = universityAccessRes.data.filter(request => 
          request.status === 0 // Assuming 0 is pending status based on your UniversityAccess.jsx
        ).length;
        
        const activeJobs = jobsRes.data.filter(job => 
          job.status === "Active"
        ).length;

        // Calculate total applicants by summing applicantCount from all jobs
        const totalApplicants = jobsRes.data.reduce((total, job) => {
          return total + (job.applicantCount || 0);
        }, 0);

        // Update stats state
        setStats({
          accessedUniversities: approvedUniversities,
          activeJobs: activeJobs,
          applicants: totalApplicants, // Now using the calculated sum of applicantCount
          pendingRequests: pendingRequests
        });

        setError(null);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        setError("Failed to load dashboard data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [token]);

  return (
    <div>
      <div className="dashboard-header">
        <h1>Recruiter Dashboard</h1>
        <p>Monitor your recruitment activities and university connections</p>
      </div>

      {loading ? (
        <div className="loading-overlay">
          <FaSyncAlt className="loading-icon" />
          Loading dashboard data...
        </div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <>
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
        </>
      )}
    </div>
  );
};

export default RecruiterHome;