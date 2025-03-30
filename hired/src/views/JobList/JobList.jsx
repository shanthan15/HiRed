import React, { useState, useEffect } from 'react';
import DeleteConfirmation from "./components/DeleteConfirmation/DeleteConfirmation";
import JobModal from "./components/JobModal/JobModal";
import JobSearch from './components/Search/JobSearch';
import { FaEdit, FaTrash, FaEye, FaBriefcase } from "react-icons/fa";
import { useLocation } from 'react-router-dom';

const JobList = ({ jobs, setJobs }) => {
    const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL;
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
                
                const studentJobsResponse = await fetch(`${BACK_END_URI}/student/jobs/all`, {
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                });
                
                const universityId = localStorage.getItem("universityId"); 
                const recruiterJobsResponse = await fetch(`${BACK_END_URI}/api/university/jobs/university/${universityId}`, {
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                });
                
                if (!studentJobsResponse.ok) throw new Error(`HTTP error! Status: ${studentJobsResponse.status}`);
                
                if (!recruiterJobsResponse.ok) console.warn(`Recruiter jobs fetch error: ${recruiterJobsResponse.status}`);
                
                const studentJobsData = await studentJobsResponse.json();
                const recruiterJobsData = recruiterJobsResponse.ok ? await recruiterJobsResponse.json() : [];
                
                const formattedRecruiterJobs = recruiterJobsData.map(job => ({
                    ...job,
                    isRecruiterJob: true
                }));
                
                const formattedStudentJobs = studentJobsData.map(job => ({
                    ...job,
                    isRecruiterJob: false
                }));
                
                const combinedJobs = [...formattedStudentJobs, ...formattedRecruiterJobs];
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
                headers: { Authorization: `Bearer ${token}` },
            });
            
            if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
            
            setLocalJobs(prev => prev.filter(job => job._id !== id));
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

            if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

            const data = await response.json();
            
            setLocalJobs(prev => prev.map(job => 
                job._id === updatedJob._id ? {
                    ...(updatedJob.isRecruiterJob ? data : data.job),
                    isRecruiterJob: updatedJob.isRecruiterJob
                } : job
            ));
            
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

    const filteredJobs = localJobs.filter(job => {
        const searchLower = searchTerm.toLowerCase();
        switch (searchCategory) {
            case "title": return job.title?.toLowerCase().includes(searchLower);
            case "company": return job.company?.toLowerCase().includes(searchLower);
            case "location": return job.location?.toLowerCase().includes(searchLower);
            default: return (
                job.title?.toLowerCase().includes(searchLower) ||
                job.company?.toLowerCase().includes(searchLower) ||
                job.location?.toLowerCase().includes(searchLower)
            );
        }
    });

    return (
        <div className="page" style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Job List</h2>

            <JobSearch
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                searchCategory={searchCategory}
                setSearchCategory={setSearchCategory}
            />

            {isLoading ? (
                <div style={{ textAlign: 'center', margin: '2rem 0' }}>
                    <div className="spinner-border" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            ) : (
                <div style={{ border: '1px solid #dee2e6', borderRadius: '4px' }}>
                    {/* Header Row */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '12px 16px',
                        backgroundColor: '#f8f9fa',
                        borderBottom: '2px solid #dee2e6',
                        fontWeight: '500',
                        gap: '16px'
                    }}>
                        <div style={{ flex: '3', minWidth: '250px' }}>Job Title</div>
                        <div style={{ flex: '2', minWidth: '150px' }}>Company</div>
                        <div style={{ flex: '2', minWidth: '150px' }}>Location</div>
                        <div style={{ flex: '1.5', minWidth: '120px' }}>Salary</div>
                        <div style={{ flex: '1', minWidth: '140px', textAlign: 'right' }}>Actions</div>
                    </div>

                    {filteredJobs.length === 0 ? (
                        <div style={{ padding: '20px', textAlign: 'center', color: '#6c757d' }}>
                            No jobs found matching your criteria.
                        </div>
                    ) : (
                        <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
                            {filteredJobs.map(job => (
                                <div key={job._id} style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    padding: '12px 16px',
                                    borderBottom: '1px solid #dee2e6',
                                    gap: '16px',
                                    backgroundColor: 'white'
                                }}>
                                    {/* Job Title Column */}
                                    <div style={{ flex: '3', minWidth: '250px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{job.title}</span>
                                        {job.isRecruiterJob && (
                                            <span style={{
                                                background: '#007bff',
                                                color: 'white',
                                                padding: '2px 8px',
                                                borderRadius: '12px',
                                                fontSize: '0.75rem',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '4px'
                                            }}>
                                                <FaBriefcase style={{ fontSize: '0.65rem' }} />
                                                Recruiter
                                            </span>
                                        )}
                                    </div>

                                    {/* Company Column */}
                                    <div style={{ flex: '2', minWidth: '150px' }}>{job.company}</div>

                                    {/* Location Column */}
                                    <div style={{ flex: '2', minWidth: '150px' }}>{job.location}</div>

                                    {/* Salary Column */}
                                    <div style={{ flex: '1.5', minWidth: '120px' }}>{job.salary || 'N/A'}</div>

                                    {/* Actions Column */}
                                    <div style={{ flex: '1', minWidth: '140px', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                        <button
                                            onClick={() => openJobDetails(job)}
                                            style={{
                                                padding: '6px 8px',
                                                background: '#17a2b8',
                                                border: 'none',
                                                borderRadius: '4px',
                                                color: 'white'
                                            }}>
                                            <FaEye />
                                        </button>
                                        <button
                                            onClick={() => startEdit(job)}
                                            style={{
                                                padding: '6px 8px',
                                                background: '#ffc107',
                                                border: 'none',
                                                borderRadius: '4px',
                                                color: 'black'
                                            }}>
                                            <FaEdit />
                                        </button>
                                        <button
                                            onClick={() => setDeleteJobId({ id: job._id, isRecruiterJob: job.isRecruiterJob })}
                                            style={{
                                                padding: '6px 8px',
                                                background: '#dc3545',
                                                border: 'none',
                                                borderRadius: '4px',
                                                color: 'white'
                                            }}>
                                            <FaTrash />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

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