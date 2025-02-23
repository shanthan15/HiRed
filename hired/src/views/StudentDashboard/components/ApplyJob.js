import React, { useState, useRef } from 'react';
import StudentSidebar from './StudentSidebar';
import Button from '@mui/material/Button';
import { IoDocumentAttachSharp, IoDocumentAttachOutline } from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';
import Header from './Header';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import axios from 'axios';

const ResumeUpload = () => {
  const [fileName, setFileName] = useState('');
  const [previewData, setPreviewData] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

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
        
        const response = await axios.post('http://localhost:3001/resume/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
          }
        });
        setPreviewData(response.data.extractedInfo);
      } catch (error) {
        console.error('Error uploading resume:', error);
      }
    }
  };

  const handleApplyClick = () => {
    if (fileName) {
      setOpenDialog(true);
      // Optionally, delay navigation or perform additional actions
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    navigate('/student-dashboard', { state: { resume: fileName } });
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
              <div className="col-md-8 resume-btns">
                <Button className="button1" onClick={() => navigate('/create-resume')}>
                  <IoDocumentAttachOutline className="resume-icon" />
                  Create new Resume
                </Button>

                <Button className="button2" onClick={handleFileUpload}>
                  <IoDocumentAttachSharp className="resume-icon" />
                  <span>Upload Resume</span>
                </Button>

                <input
                  ref={fileInputRef}
                  type="file"
                  style={{ display: 'none' }}
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                />

                <div className="resume-info">
                  {fileName && <p>Uploaded Resume: {fileName}</p>}

                  {previewData && (
                    <div className="resume-preview">
                      <h3>Resume Preview</h3>
                      <p><strong>Name:</strong> {previewData.name}</p>
                      <p><strong>Email:</strong> {previewData.email}</p>
                      {/* Render additional preview fields as necessary */}
                    </div>
                  )}

                  {fileName && (
                    <div style={{ marginTop: '20px' }}>
                      <Button onClick={handleApplyClick} className="apply-btn file-name" variant="contained" fullWidth>
                        Apply with Resume
                      </Button>
                    </div>
                  )}
                </div>
              </div>
              <div className="col-md-2"></div>
            </div>
          </div>
        </div>
      </div>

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
