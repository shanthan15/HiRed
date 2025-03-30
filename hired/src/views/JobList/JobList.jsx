import React, { useState, useEffect } from 'react';
import DeleteConfirmation from "./components/DeleteConfirmation/DeleteConfirmation";
import JobModal from "./components/JobModal/JobModal";
import JobSearch from './components/Search/JobSearch';
import { FaEdit, FaTrash, FaEye, FaSearch, FaBriefcase } from "react-icons/fa";
import { useLocation } from 'react-router-dom';

const JobList = ({ jobs, setJobs }) => {
    const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL
    const [localJobs, setLocalJobs] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [deleteJobId, setDeleteJobId] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [searchCategory, setSearchCategory] = useState("all");
    const location = useLocation();
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchAllJobs = async () => {
            setIsLoading(true);
            try {
                const token = localStorage.getItem("authToken");
                
                // Fetch student jobs
                const studentJobsResponse = await fetch(`${BACK_END_URI}/student/jobs/all`, {
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                });
                
                // Fetch recruiter jobs - updated endpoint to match server configuration
                const recruiterJobsResponse = await fetch(`${BACK_END_URI}/api/university/jobs`, {
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                });
                
                if (!studentJobsResponse.ok) {
                    throw new Error(`HTTP error! Status: ${studentJobsResponse.status}`);
                }
                
                if (!recruiterJobsResponse.ok) {
                    console.warn(`Recruiter jobs fetch error: ${recruiterJobsResponse.status}`);
                    // Continue with just student jobs if recruiter jobs fail
                }
                
                const studentJobsData = await studentJobsResponse.json();
                // Only process recruiter jobs if the response was successful
                const recruiterJobsData = recruiterJobsResponse.ok ? await recruiterJobsResponse.json() : [];
                
                // Mark recruiter jobs with a type
                const formattedRecruiterJobs = recruiterJobsData.map(job => ({
                    ...job,
                    isRecruiterJob: true
                }));
                
                // Mark student jobs with a type (for consistency)
                const formattedStudentJobs = studentJobsData.map(job => ({
                    ...job,
                    isRecruiterJob: false
                }));
                
                // Combine the two job types
                const combinedJobs = [...formattedStudentJobs, ...formattedRecruiterJobs];
                
                // Sort by posted date (newest first)
                combinedJobs.sort((a, b) => new Date(b.posted) - new Date(a.posted));
                
                setLocalJobs(combinedJobs);
            } catch (error) {
                console.error("Error fetching jobs:", error);
            } finally {
                setIsLoading(false);
            }
        };
    
        fetchAllJobs();
    }, []);
    
    const handleDelete = async (id, isRecruiterJob) => {
        try {
            const token = localStorage.getItem("authToken");
            const endpoint = isRecruiterJob 
                ? `${BACK_END_URI}/api/university/jobs/${id}`
                : `${BACK_END_URI}/student/jobs/delete/${id}`;

            const response = await fetch(endpoint, {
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
            const token = localStorage.getItem("authToken");
            const endpoint = updatedJob.isRecruiterJob
                ? `${BACK_END_URI}/api/university/jobs/${updatedJob._id}`
                : `${BACK_END_URI}/student/jobs/update/${updatedJob._id}`;

            const response = await fetch(endpoint, {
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
            
            // Update the job in the local state
            setLocalJobs((prevJobs) =>
                prevJobs.map((job) => (job._id === updatedJob._id ? {
                    ...(updatedJob.isRecruiterJob ? data : data.job),
                    isRecruiterJob: updatedJob.isRecruiterJob
                } : job))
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

            {/* Loading indicator */}
            {isLoading ? (
                <div className="text-center my-4">
                    <div className="spinner-border" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            ) : (
                /* Scrollable Job List */
                <div className="jobs-container">
                    {filteredJobs.length === 0 ? (
                        <p className="text-center my-4">No jobs found matching your criteria.</p>
                    ) : (
                        <ul className="list-unstyled job-list-scroll">
                            {filteredJobs.map((job) => (
                                <li key={job._id} className="job-item-container">
                                    <div className="d-flex align-items-center">
                                        <div className="job-title">{job.title}</div>
                                        {job.isRecruiterJob && (
                                            <span className="badge bg-primary ms-2">
                                                <FaBriefcase className="me-1" /> Recruiter
                                            </span>
                                        )}
                                    </div>
                                    <div className="job-subtitle">
                                        {job.company} - {job.location}
                                        {job.salary && <span className="ms-2">| {job.salary}</span>}
                                    </div>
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
                                            onClick={() => setDeleteJobId({id: job._id, isRecruiterJob: job.isRecruiterJob})}
                                        >
                                            <FaTrash /> Delete
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}

            {/* Modals */}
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
                    onConfirm={() => handleDelete(deleteJobId.id, deleteJobId.isRecruiterJob)}
                    onCancel={() => setDeleteJobId(null)}
                />
            )}
        </div>
    );
};

export default JobList;