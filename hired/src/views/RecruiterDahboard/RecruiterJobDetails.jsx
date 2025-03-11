// RecruiterJobDetailPage.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../../styles/RecruiterJobDetails.css";

const RecruiterJobDetailPage = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app, you'd fetch the job data from an API
    // For now, we'll simulate with localStorage or dummy data
    const fetchJob = () => {
      // This is just a placeholder, replace with actual data fetching
      const dummyJobs = [
        {
          id: 1,
          title: "Software Engineer",
          company: "TechCorp",
          location: "Remote",
          type: "Full-time",
          applicants: 24,
          posted: "2025-03-01",
          status: "Active",
          skills: "React, JavaScript, Node.js",
          description: "We are looking for a software engineer to join our team.",
          salary: "$80,000 - $120,000"
        },
        // ... other jobs
      ];
      
      const foundJob = dummyJobs.find(j => j.id === parseInt(jobId));
      
      if (foundJob) {
        setJob(foundJob);
      }
      setLoading(false);
    };

    fetchJob();
  }, [jobId]);

  if (loading) {
    return <div>Loading job details...</div>;
  }

  if (!job) {
    return <div>Job not found. <button onClick={() => navigate('/recruiter/jobs')}>Back to Jobs</button></div>;
  }

  return (
    <div className="job-details-page">
      <button className="back-button" onClick={() => navigate('/recruiter/jobs')}>
        &larr; Back to Jobs
      </button>
      
      <div className="job-header">
        <h1>{job.title}</h1>
        <span className={`status-badge ${job.status.toLowerCase()}`}>
          {job.status}
        </span>
      </div>
      
      <div className="job-meta">
        <div className="meta-item">
          <span className="meta-label">Company:</span>
          <span className="meta-value">{job.company}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Location:</span>
          <span className="meta-value">{job.location}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Type:</span>
          <span className="meta-value">{job.type}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Salary:</span>
          <span className="meta-value">{job.salary}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Posted:</span>
          <span className="meta-value">{new Date(job.posted).toLocaleDateString()}</span>
        </div>
      </div>
      
      <div className="job-section">
        <h2>Description</h2>
        <p>{job.description}</p>
      </div>
      
      <div className="job-section">
        <h2>Skills</h2>
        <div className="skills-list">
          {job.skills.split(',').map((skill, index) => (
            <span className="skill-tag" key={index}>{skill.trim()}</span>
          ))}
        </div>
      </div>
      
      <div className="job-section">
        <h2>Applicants ({job.applicants})</h2>
        {/* Add applicant list/table here */}
        <div className="applicants-placeholder">
          Applicant information would be displayed here.
        </div>
      </div>
    </div>
  );
};

export default RecruiterJobDetailPage;