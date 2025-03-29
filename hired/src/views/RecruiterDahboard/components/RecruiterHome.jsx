import React, { useState, useEffect } from "react";
import { FaUniversity, FaBriefcase, FaUserGraduate, FaRegClock, FaSyncAlt } from "react-icons/fa";
import axios from "axios";
import '../../../styles/RecruiterDashboard.css'

const RecruiterHome = () => {
  // State for dashboard stats
  const [stats, setStats] = useState({
    accessedUniversities: 0,
    activeJobs: 0,
    applicants: 0,
    pendingRequests: 0
  });
  
  // State for recent applications (jobs with recent applicant activity)
  const [recentApplications, setRecentApplications] = useState([]);
  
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
          request.status === 1 // Approved
        ).length;
        
        const pendingRequests = universityAccessRes.data.filter(request => 
          request.status === 0 // Pending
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
          applicants: totalApplicants,
          pendingRequests: pendingRequests
        });

        // Process recent applications:
        // 1. Filter jobs that have at least one applicant.
        // 2. For each job, find the most recent application date.
        // 3. Sort the jobs by this most recent date (descending) and take the top four.
        const jobsWithApplicants = jobsRes.data.filter(job => job.applicants && job.applicants.length > 0);
        
        const jobsWithRecentDate = jobsWithApplicants.map(job => {
          // Get the most recent appliedAt date for the job's applicants
          const mostRecentApplication = job.applicants.reduce((latest, current) => {
            const currentDate = new Date(current.appliedAt);
            const latestDate = latest ? new Date(latest.appliedAt) : new Date(0);
            return currentDate > latestDate ? current : latest;
          }, null);
          
          return {
            jobId: job._id,
            title: job.title,
            company: job.company,
            mostRecentApplicationDate: mostRecentApplication ? new Date(mostRecentApplication.appliedAt) : null
          }
        });
        
        // Sort by the most recent application date in descending order
        jobsWithRecentDate.sort((a, b) => b.mostRecentApplicationDate - a.mostRecentApplicationDate);
        
        // Get top four jobs with the most recent applications
        const recentJobs = jobsWithRecentDate.slice(0, 4);
        setRecentApplications(recentJobs);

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
                <div>Position</div>
                <div>Company</div>
                <div>Latest Application</div>
              </div>
              
              {recentApplications.map(app => (
                <div className="application-item" key={app.jobId}>
                  <div>{app.title}</div>
                  <div>{app.company}</div>
                  <div>{app.mostRecentApplicationDate ? app.mostRecentApplicationDate.toLocaleDateString() : 'N/A'}</div>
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