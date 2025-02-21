import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const StudentDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchJobs = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("Unauthorized: No token found. Please log in.");
          navigate("/login");
          return;
        }

        console.log("Token found:", token);

        const response = await axios.get("http://localhost:3001/student/jobs", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        console.log("Jobs received from API:", response.data); // ✅ Debugging API response

        setJobs(response.data);
      } catch (err) {
        console.error("Error fetching jobs:", err);
        setError(err.response?.data?.message || "Failed to fetch jobs. Please try again.");
        if (err.response?.status === 401) {
          navigate("/login");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobs();
  }, [navigate]);

  if (isLoading) {
    return <p>Loading jobs...</p>;
  }

  if (error) {
    return <p>Error: {error}</p>;
  }

  return (
    <div>
      <h2>Student Dashboard</h2>
      {jobs.length > 0 ? (
        <ul>
          {jobs.map((job) => (
            <li key={job._id}>
              <h3>{job.title}</h3>
              <p>Company: {job.company}</p>
              <p>University ID: {job.university?._id || "N/A"}</p> {/* ✅ Display university ID */}
            </li>
          ))}
        </ul>
      ) : (
        <p>No jobs found for your university.</p>
      )}
    </div>
  );
};

export default StudentDashboard;
