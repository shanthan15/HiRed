import React, { useState, useEffect } from "react";
import { FaEdit, FaTrash, FaEye, FaSearch } from "react-icons/fa";
import DeleteConfirmation from "./components/DeleteConfirmation/DeleteConfirmation";
import JobModal from "./components/JobModal/JobModal";

const JobList = ({ setJobs }) => {  // setJobs is a prop here
    const [localJobs, setLocalJobs] = useState([]);  // Use a different name for the local state

    const [editJob, setEditJob] = useState(null);
    const [deleteJobId, setDeleteJobId] = useState(null);
    const [selectedJob, setSelectedJob] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [searchCategory, setSearchCategory] = useState("all");

    // Load jobs from the API on component mount
    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch('http://localhost:3001/jobs', {  // Use absolute URL
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                const data = await response.json();
                setLocalJobs(data); // Update the local state with the fetched jobs
            } catch (error) {
                console.error("Error fetching jobs:", error);
                // Handle the error in the UI
            }
        };

        fetchJobs();
    }, []); // Empty dependency array means this runs only once on mount


    const handleDelete = async (id) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3001/jobs/${id}`, { // Use absolute URL
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            setLocalJobs((prevJobs) => prevJobs.filter((job) => job._id !== id)); // Assuming the ID is now '_id' from MongoDB
            setDeleteJobId(null);
        } catch (error) {
            console.error("Error deleting job:", error);
            // Handle the error in the UI
        }
    };

    const handleEdit = async (updatedJob) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3001/jobs/${updatedJob._id}`, { // Use absolute URL
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(updatedJob)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const data = await response.json();
            console.log("Job updated:", data);
            setLocalJobs((prevJobs) =>
                prevJobs.map((job) =>
                    job._id === updatedJob._id ? data.job : job  // Assuming the ID is now '_id' from MongoDB
                )
            );
            setEditJob(null);
            setIsEditing(false);
        } catch (error) {
            console.error("Error updating job:", error);
            // Handle the error in the UI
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

    const filteredJobs = localJobs.filter((job) => {  // Use localJobs here
        const searchLower = searchTerm.toLowerCase();

        switch (searchCategory) {
            case "title":
                return job.title.toLowerCase().includes(searchLower);
            case "company":
                return job.company.toLowerCase().includes(searchLower);
            case "location":
                return job.location.toLowerCase().includes(searchLower);
            default:
                return (
                    job.title.toLowerCase().includes(searchLower) ||
                    job.company.toLowerCase().includes(searchLower) ||
                    job.location.toLowerCase().includes(searchLower)
                );
        }
    });

    return (
        <div className="page">
            <h2>Job List</h2>

            {/* Search Section */}
            <div className="search-section mb-4">
                <div className="search-container">
                    <div className="input-group">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Search jobs..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <select
                            className="form-select"
                            value={searchCategory}
                            onChange={(e) => setSearchCategory(e.target.value)}
                            style={{maxWidth: '150px'}}
                        >
                            <option value="all">All</option>
                            <option value="title">Job Title</option>
                            <option value="company">Company</option>
                            <option value="location">Location</option>
                        </select>
                        <span className="input-group-text">
                            <FaSearch/>
                        </span>
                    </div>
                </div>
            </div>

            {/* Scrollable Job List */}
            <div className="jobs-container">
                <ul className="list-unstyled job-list-scroll">
                    {filteredJobs.map((job) => (
                        <li key={job._id} className="job-item">  {/* Assuming the ID is now '_id' from MongoDB */}
                            <span>
                                <div className="job-title">{job.title}</div>
                                <div className="job-subtitle">{job.company} - {job.location}</div>
                            </span>
                            <div>
                                <button
                                    className="btn btn-info btn-sm me-2"
                                    onClick={() => openJobDetails(job)}
                                >
                                    <FaEye/> View
                                </button>
                                <button
                                    className="btn btn-warning btn-sm me-2"
                                    onClick={() => startEdit(job)}
                                >
                                    <FaEdit/> Edit
                                </button>
                                <button
                                    className="btn btn-danger btn-sm"
                                    onClick={() => setDeleteJobId(job._id)}  // Assuming the ID is now '_id' from MongoDB
                                >
                                    <FaTrash/> Delete
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>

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