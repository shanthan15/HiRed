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
    const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL || 'http://localhost:3001';
    const [fileName, setFileName] = useState('');
    const [previewData, setPreviewData] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);
    const [openPreviewDialog, setOpenPreviewDialog] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [resumePath, setResumePath] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef(null);
    const navigate = useNavigate();
    const location = useLocation();

    // Get job ID from location state or localStorage
    const jobId = location.state?.jobId || localStorage.getItem("jobIdForApplication");

    useEffect(() => {
        console.log("Job ID:", jobId);
    }, [jobId]);

    const handleCreateResumeClick = () => {
        localStorage.setItem("jobIdForApplication", jobId);
        navigate('/create-resume');
    };

    const handleFileUpload = () => {
        fileInputRef.current.click();
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file type
        const validTypes = ['application/pdf', 
                          'application/msword', 
                          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (!validTypes.includes(file.type)) {
            setErrorMessage('Please upload a PDF or Word document (PDF, DOC, DOCX)');
            return;
        }

        setFileName(file.name);
        setIsUploading(true);
        setErrorMessage('');

        const formData = new FormData();
        formData.append('resume', file);

        try {
            const token = localStorage.getItem('studentAuthToken');
            if (!token) {
                throw new Error('Please login to upload a resume');
            }

            const response = await axios.post(`${BACK_END_URI}/resume/upload`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                },
                timeout: 30000 // 30 seconds timeout
            });

            setPreviewData(response.data);
            setResumePath(response.data.resumePath);
        } catch (error) {
            console.error('Upload error:', error);
            setErrorMessage(error.response?.data?.message || 
                          error.message || 
                          'Failed to upload resume. Please try again.');
        } finally {
            setIsUploading(false);
        }
    };

    const handleApplyClick = async () => {
        if (!resumePath || !jobId) {
            setErrorMessage("Please complete all requirements before applying");
            return;
        }
    
        try {
            const token = localStorage.getItem('studentAuthToken');
            if (!token) {
                throw new Error("Authentication required");
            }
    
            const response = await axios.post(
                `${BACK_END_URI}/api/recruiter-apply/recruiter-jobs/${jobId}/apply`,
                { resumePath },
                { 
                    headers: { 
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    timeout: 10000
                }
            );
    
            if (response.status === 200) {
                setOpenDialog(true);
                localStorage.removeItem("jobIdForApplication");
            }
        } catch (error) {
            console.error('Application error details:', error);
            const errorMessage = error.response?.data?.message || 
                               error.message || 
                               "Application failed due to unexpected error";
            
            // Handle specific error cases
            if (error.response?.status === 400) {
                setErrorMessage("Duplicate application detected");
            } else if (error.response?.status === 404) {
                setErrorMessage("Job listing not found");
            } else {
                setErrorMessage(errorMessage);
            }
        }
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        navigate('/applied-jobs');
    };

    const handleOpenPreview = () => {
        if (previewData) {
            setOpenPreviewDialog(true);
        }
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
            
                <div className="right-content-create-resume">
                    <div className="right-content-header-2">
                        <div className="container">
                            <div className="row job-listing-row">
                                <div className="col-md-2"></div>
                                <div className="col-md-8">
                                    <div className="resume-btns d-flex justify-content-center align-items-center gap-4 mb-4">
                                        <div className="text-center">
                                            <Button
                                                className="button1 p-4 d-flex flex-column align-items-center"
                                                onClick={handleCreateResumeClick}
                                                style={{ 
                                                    width: '200px', 
                                                    height: '200px', 
                                                    display: 'flex', 
                                                    flexDirection: 'column', 
                                                    justifyContent: 'center', 
                                                    alignItems: 'center' 
                                                }}
                                            >
                                                <IoDocumentAttachOutline className="resume-icon mb-2" style={{ fontSize: '48px' }} />
                                                <span>CREATE NEW RESUME</span>
                                            </Button>
                                        </div>

                                        <div className="text-center">
                                            <Button
                                                className="button2 p-4 d-flex flex-column align-items-center"
                                                onClick={handleFileUpload}
                                                style={{ 
                                                    width: '200px', 
                                                    height: '200px', 
                                                    backgroundColor: '#87CEEB', 
                                                    display: 'flex', 
                                                    flexDirection: 'column', 
                                                    justifyContent: 'center', 
                                                    alignItems: 'center' 
                                                }}
                                                disabled={isUploading}
                                            >
                                                <IoDocumentAttachSharp className="resume-icon mb-2" style={{ fontSize: '48px' }} />
                                                <span>UPLOAD RESUME</span>
                                            </Button>
                                        </div>
                                    </div>

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        style={{ display: 'none' }}
                                        accept=".pdf,.doc,.docx"
                                        onChange={handleFileChange}
                                        disabled={isUploading}
                                    />

                                    {isUploading && (
                                        <div className="text-center mb-3">
                                            <p>Uploading your resume, please wait...</p>
                                        </div>
                                    )}

                                    {fileName && (
                                        <div className="d-flex flex-column align-items-center mt-4">
                                            <div className="d-flex gap-2 mb-3">
                                                <Button
                                                    onClick={handleOpenPreview}
                                                    variant="outlined"
                                                    style={{ borderColor: '#87CEEB', color: '#87CEEB' }}
                                                    disabled={!previewData}
                                                >
                                                    PREVIEW RESUME
                                                </Button>
                                                <Button
                                                    onClick={handleApplyClick}
                                                    variant="contained"
                                                    style={{ backgroundColor: '#4169E1' }}
                                                    disabled={!resumePath || isUploading}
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
                            <div className="mb-4">
                                <h4 className="mb-3">Personal Information</h4>
                                <p><strong>Name:</strong> {previewData.extractedInfo.personalInfo?.fullName || 'Not specified'}</p>
                                <p><strong>Email:</strong> {previewData.extractedInfo.personalInfo?.email || 'Not specified'}</p>
                                <p><strong>Phone:</strong> {previewData.extractedInfo.personalInfo?.phone || 'Not specified'}</p>
                                <p><strong>Location:</strong> {previewData.extractedInfo.personalInfo?.location || 'Not specified'}</p>
                                {previewData.extractedInfo.personalInfo?.linkedin && (
                                    <p><strong>LinkedIn:</strong> {previewData.extractedInfo.personalInfo.linkedin}</p>
                                )}
                            </div>

                            {previewData.extractedInfo.education?.length > 0 && (
                                <div className="mb-4">
                                    <h4 className="mb-3">Education</h4>
                                    {previewData.extractedInfo.education.map((edu, index) => (
                                        <div key={index} className="mb-2">
                                            <p>{edu}</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {previewData.extractedInfo.experience?.length > 0 && (
                                <div className="mb-4">
                                    <h4 className="mb-3">Experience</h4>
                                    {previewData.extractedInfo.experience.map((exp, index) => (
                                        <div key={index} className="mb-2">
                                            <p>{exp}</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {previewData.extractedInfo.skills?.length > 0 && (
                                <div className="mb-4">
                                    <h4 className="mb-3">Skills</h4>
                                    <p>{previewData.extractedInfo.skills.join(', ')}</p>
                                </div>
                            )}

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
