import React, { useState, useRef, useEffect } from 'react';
import StudentSidebar from './StudentSidebar';
import Button from '@mui/material/Button';
import { IoDocumentAttachSharp, IoDocumentAttachOutline } from 'react-icons/io5';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from './Header';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import axios from 'axios';

const ResumeUpload = () => {
    const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL
    const [fileName, setFileName] = useState('');
    const [previewData, setPreviewData] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);
    const [openPreviewDialog, setOpenPreviewDialog] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [resumePath, setResumePath] = useState('');
    const fileInputRef = useRef(null);
    const navigate = useNavigate();
    const location = useLocation();

    //removed this while solving merge conflicts 
    // const handleCreateResumeClick = () => {
    //     localStorage.setItem("jobIdForApplication", jobId);  // Store jobId in localStorage
    //     navigate('/create-resume');
    //   };
      

    // // Get the job ID from the route state (using useLocation)
    // // const jobId = location.state?.jobId;

    // const jobId = localStorage.getItem("jobIdForApplication");

    // Get the job ID from the route state
    const jobId = location.state?.jobId;

    useEffect(() => {
        console.log("Job ID from location state:", jobId);
    }, [jobId]);

    const handleFileUpload = () => {
        fileInputRef.current.click();
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (file) {
            setFileName(file.name);
            const formData = new FormData();
            formData.append('resume', file);

            try {
                const token = localStorage.getItem('studentAuthToken');
                const response = await axios.post(`${BACK_END_URI}/resume/upload`, formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        'Authorization': `Bearer ${token}`
                    }
                });
                setPreviewData(response.data);
                // Save the resume path for later use
                if (response.data.resumePath) {
                    setResumePath(response.data.resumePath);
                }
            } catch (error) {
                console.error('Error uploading resume:', error);
            }
        }
    };

    const handleApplyClick = async () => {
        if (fileName && jobId && resumePath) {
            setErrorMessage('');
            // Use the same token variable consistently
            const token = localStorage.getItem('studentAuthToken');
            
            // First try to apply for a regular job
            try {
                const response = await axios.post(
                    `${BACK_END_URI}/student/jobs/${jobId}/apply`,
                    { resumePath },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        },
                    }
                );
    
                if (response.status === 200) {
                    try {
                        await axios.post(
                            `${BACK_END_URI}/student/jobs/${jobId}/mark-applied`, // new API endpoint
                            {}, // No body needed
                            {
                                headers: {
                                    Authorization: `Bearer ${token}`,
                                },
                            }
                        );
                    } catch (markReadError) {
                        console.error("Error marking job as applied:", markReadError);
                        // Optionally, handle this error (e.g., notify the user or log it)
                    }
                    setOpenDialog(true); // Show success dialog
                    return; // Exit if successful
                }
            } catch (regularJobError) {
                console.log("Regular job application failed, trying recruiter job...");
                
                try {
                    const recruiterResponse = await axios.post(
                        `${BACK_END_URI}/api/recruiter-apply/recruiter-jobs/${jobId}/apply`,
                        { resumePath },
                        {
                            headers: {
                                Authorization: `Bearer ${token}`,
                                'Content-Type': 'application/json'
                            },
                        }
                    );
    
                    if (recruiterResponse.status === 200) {
                        setOpenDialog(true); // Show success dialog
                        return; // Exit if successful
                    } 
                } catch (recruiterJobError) {
                    console.error("Error applying for recruiter job:", recruiterJobError);
                    setErrorMessage("Failed to apply for this job. The job may not exist or you've already applied.");
                }
            }
        } else {
            if (!resumePath) {
                setErrorMessage("Please upload a resume before applying");
            } else {
                setErrorMessage("Please upload a resume and ensure job ID is provided");
            }
        }
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        navigate('/applied-jobs'); // Redirect after successful application
    };

    const handleOpenPreview = () => {
        setOpenPreviewDialog(true);
    };

    const handleClosePreview = () => {
        setOpenPreviewDialog(false);
    };

    return (
        <>
            <Header />
            <div className="main d-flex container-fluid">
                <div className="sidebarWrapper">
                    <StudentSidebar />
                </div>
            </div>

            <div className="right-content">
                <div className="right-content-header-2">
                    <div className="container">
                        <div className="row job-listing-row">
                            <div className="col-md-2"></div>
                            <div className="col-md-8">
                                <div className="resume-btns d-flex justify-content-center gap-4 mb-4">
                                    <div className="text-center">
                                        <Button
                                            className="button1 p-4 d-flex flex-column align-items-center"
                                            onClick={handleCreateResumeClick}
                                            style={{ width: '200px', height: '200px' }}
                                        >
                                            <IoDocumentAttachOutline className="resume-icon mb-2" style={{ fontSize: '48px' }} />
                                            <span>CREATE NEW RESUME</span>
                                        </Button>
                                    </div>

                                    <div className="text-center">
                                        <Button
                                            className="button2 p-4 d-flex flex-column align-items-center"
                                            onClick={handleFileUpload}
                                            style={{ width: '200px', height: '200px', backgroundColor: '#87CEEB' }}
                                        >
                                            <IoDocumentAttachSharp className="resume-icon mb-2" style={{ fontSize: '48px' }} />
                                            <span>UPLOAD RESUME</span>
                                        </Button>
                                    </div>

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        style={{ display: 'none' }}
                                        accept=".pdf,.doc,.docx"
                                        onChange={handleFileChange}
                                    />
                                </div>

                                {fileName && (
                                    <div className="d-flex flex-column align-items-center mt-4">
                                        <div className="d-flex gap-2 mb-3">
                                            <Button
                                                onClick={handleOpenPreview}
                                                variant="outlined"
                                                style={{ borderColor: '#87CEEB', color: '#87CEEB' }}
                                            >
                                                PREVIEW RESUME
                                            </Button>
                                            <Button
                                                onClick={handleApplyClick}
                                                variant="contained"
                                                style={{ backgroundColor: '#4169E1' }}
                                                disabled={!jobId || !resumePath}
                                            >
                                                APPLY WITH RESUME
                                            </Button>
                                        </div>
                                        <p className="text-center mb-0">
                                            Uploaded Resume: {fileName}
                                        </p>
                                        {!jobId && <p className="text-danger">Error: Job ID is missing. Please try again.</p>}
                                        {errorMessage && <p className="text-danger">{errorMessage}</p>}
                                    </div>
                                )}
                            </div>
                            <div className="col-md-2"></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Preview Dialog */}
            <Dialog
                open={openPreviewDialog}
                onClose={handleClosePreview}
                maxWidth="md"
                fullWidth
            >
                <DialogTitle>
                    Resume Preview
                    <Button
                        onClick={handleClosePreview}
                        style={{ position: 'absolute', right: '1rem', top: '1rem' }}
                    >
                        ✕
                    </Button>
                </DialogTitle>
                <DialogContent>
                    {previewData && previewData.extractedInfo && (
                        <div className="resume-preview py-3">
                            {/* Personal Information */}
                            <div className="mb-4">
                                <h4 className="mb-3">Personal Information</h4>
                                <p><strong>Name:</strong> {previewData.extractedInfo.personalInfo.fullName}</p>
                                <p><strong>Email:</strong> {previewData.extractedInfo.personalInfo.email}</p>
                                <p><strong>Phone:</strong> {previewData.extractedInfo.personalInfo.phone}</p>
                                <p><strong>Location:</strong> {previewData.extractedInfo.personalInfo.location}</p>
                                {previewData.extractedInfo.personalInfo.linkedin && (
                                    <p><strong>LinkedIn:</strong> {previewData.extractedInfo.personalInfo.linkedin}</p>
                                )}
                            </div>

                            {/* Education */}
                            {previewData.extractedInfo.education && previewData.extractedInfo.education.length > 0 && (
                                <div className="mb-4">
                                    <h4 className="mb-3">Education</h4>
                                    {previewData.extractedInfo.education.map((edu, index) => (
                                        <div key={index} className="mb-2">
                                            <p>{edu}</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Experience */}
                            {previewData.extractedInfo.experience && previewData.extractedInfo.experience.length > 0 && (
                                <div className="mb-4">
                                    <h4 className="mb-3">Experience</h4>
                                    {previewData.extractedInfo.experience.map((exp, index) => (
                                        <div key={index} className="mb-2">
                                            <p>{exp}</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Skills */}
                            {previewData.extractedInfo.skills && previewData.extractedInfo.skills.length > 0 && (
                                <div className="mb-4">
                                    <h4 className="mb-3">Skills</h4>
                                    <p>{previewData.extractedInfo.skills.join(', ')}</p>
                                </div>
                            )}

                            {/* Resume ID and Path */}
                            <div className="mt-4 text-muted">
                                <small>Resume ID: {previewData.resumeId}</small>
                                {resumePath && (
                                    <small><br />Resume Path: {resumePath}</small>
                                )}
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Apply Confirmation Dialog */}
            <Dialog open={openDialog} onClose={handleCloseDialog}>
                <DialogTitle>Thank You for Applying!</DialogTitle>
                <DialogContent>
                    <p>
                        Thank you for applying for the job. If your skills are a match, the recruiter will contact you.
                    </p>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog} className='btn btn-dark'>
                        Close
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default ResumeUpload;