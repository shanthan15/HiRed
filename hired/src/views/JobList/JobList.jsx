import React, { useState, useEffect } from 'react';
import DeleteConfirmation from "./components/DeleteConfirmation/DeleteConfirmation";
import JobModal from "./components/JobModal/JobModal";
import JobSearch from './components/JobSearch/JobSearch'; // Add this import at the top
import { FaEdit, FaTrash, FaEye, FaSearch } from "react-icons/fa";
import { useLocation } from 'react-router-dom';


const JobList = ({ jobs, setJobs }) => {
    const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL
    const [localJobs, setLocalJobs] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [deleteJobId, setDeleteJobId] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [searchCategory, setSearchCategory] = useState("all");
    const location = useLocation(); // Get the current route

    useEffect(() => {
      const fetchJobs = async () => {
          try {
              const token = localStorage.getItem("studentAuthToken");
              console.log(localStorage.getItem("studentAuthToken"));
              const response = await fetch(`${BACK_END_URI}/jobs`, {
                  headers: {
                      "Authorization": `Bearer ${token}`,
                      "Content-Type": "application/json",
                  },
              });
              if (!response.ok) {
                  throw new Error(`HTTP error! Status: ${response.status}`);
              }
              const data = await response.json();
              setLocalJobs(data);
          } catch (error) {
              console.error("Error fetching jobs:", error);
          }
      };
  
      fetchJobs();
  }, []);
  
  
    const handleDelete = async (id) => {
        try {
            const token = localStorage.getItem("token");
            console.log(token);
            const response = await fetch(`${BACK_END_URI}/jobs/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            setLocalJobs((prevJobs) => prevJobs.filter((job) => job._id !== id));
            setDeleteJobId(null);
        } catch (error) {
            console.error("Error deleting job:", error);
        }
    };

    const handleEdit = async (updatedJob) => {
        try {
            const token = localStorage.getItem("token");
            const response = await fetch(`${BACK_END_URI}/jobs/${updatedJob._id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(updatedJob),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const data = await response.json();
            setLocalJobs((prevJobs) =>
                prevJobs.map((job) => (job._id === updatedJob._id ? data.job : job))
            );
            setSelectedJob(null);
            setIsEditing(false);
        } catch (error) {
            console.error("Error updating job:", error);
        }
    };

    const openJobDetails = (job) => {
        setSelectedJob(job);
        setIsEditing(false);
    };

    const startEdit = (job) => {
        setSelectedJob(job);
        setIsEditing(true);
    };

    const filteredJobs = localJobs.filter((job) => {
        const searchLower = searchTerm.toLowerCase();

        switch (searchCategory) {
            case "title":
                return job.title?.toLowerCase().includes(searchLower);
            case "company":
                return job.company?.toLowerCase().includes(searchLower);
            case "location":
                return job.location?.toLowerCase().includes(searchLower);
            default:
                return (
                    job.title?.toLowerCase().includes(searchLower) ||
                    job.company?.toLowerCase().includes(searchLower) ||
                    job.location?.toLowerCase().includes(searchLower)
                );
        }
    });

    return (
        <div className="page">
            <h2>Job List</h2>


            {/* Compact Search Section */}
            <JobSearch
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                searchCategory={searchCategory}
                setSearchCategory={setSearchCategory}
            />

            {/* Scrollable Job List */}
            <div className="jobs-container">
                <ul className="list-unstyled job-list-scroll">
                    {filteredJobs?.map((job) => (
                        <li key={job._id} className="job-item">
                            <span>
                                <div className="job-title">{job.title}</div>
                                <div className="job-subtitle">
                                    {job.company} - {job.location}
                                    {job.salary && <span className="ms-2">| {job.salary}</span>}
                                </div>
                            </span>
                            <div>
                                <button
                                    className="btn btn-info btn-sm me-2"
                                    onClick={() => openJobDetails(job)}
                                >
                                    <FaEye /> View
                                </button>
                                <button
                                    className="btn btn-warning btn-sm me-2"
                                    onClick={() => startEdit(job)}
                                >
                                    <FaEdit /> Edit
                                </button>
                                <button
                                    className="btn btn-danger btn-sm"
                                    onClick={() => setDeleteJobId(job._id)}
                                >
                                    <FaTrash /> Delete
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>


            {/* Modals remain the same */}
            {selectedJob && (
                <JobModal
                    job={selectedJob}
                    isEditing={isEditing}
                    onClose={() => {
                        setSelectedJob(null);
                        setIsEditing(false);
                    }}
                    onSave={handleEdit}
                />
            )}

            {deleteJobId && (
                <DeleteConfirmation
                    onConfirm={() => handleDelete(deleteJobId)}
                    onCancel={() => setDeleteJobId(null)}
                />
            )}
        </div>
    );
};

export default JobList;

