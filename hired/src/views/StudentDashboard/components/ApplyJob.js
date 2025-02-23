import React, { useState, useRef } from 'react';
import StudentSidebar from './StudentSidebar';
import Button from '@mui/material/Button';
import { IoDocumentAttachSharp, IoDocumentAttachOutline } from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';  // For navigation
import Header from './Header';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';

const ResumeUpload = () => {
  const [fileName, setFileName] = useState('');
  const [openDialog, setOpenDialog] = useState(false); // State to handle dialog visibility
  const fileInputRef = useRef(null); // Reference for the file input
  const navigate = useNavigate(); // To navigate to the other page

  const handleFileUpload = () => {
    fileInputRef.current.click(); // Trigger file input click when button is clicked
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFileName(file.name); // Set the file name in state
    }
  };

  const handleApplyClick = () => {
    if (fileName) {
      // Show the popup dialog on applying with the resume
      setOpenDialog(true);

      // Optionally, you can navigate to the job apply page after a delay or interaction
      // navigate('/student-dashboard', { state: { resume: fileName } });
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false); // Close the dialog
    navigate('/student-dashboard', { state: { resume: fileName } }); // Navigate to job apply page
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
              <div className="col-md-2 col-12 col-sm-12 col-lg-2"></div>
              <div className="col-md-8 col-12 col-sm-12 col-lg-8 resume-btns">
                <Button className="button1" data-aos="zoom-in" onClick={() => navigate('/create-resume')}>
                  <IoDocumentAttachOutline className="resume-icon" />
                  Create new Resume
                </Button>

                <Button className="button2" onClick={handleFileUpload} data-aos="zoom-in">
                  <IoDocumentAttachSharp className="resume-icon" />
                  <span>Upload Resume</span>
                </Button>

                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  style={{ display: 'none' }}
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                />

                <div className="resume-info">
                  {/* Show the file name if a file is uploaded */}
                  {fileName && (
                    <div>
                      <p>Uploaded Resume: {fileName}</p>
                    </div>
                  )}

                  {/* Apply with Resume button, displayed below Upload Resume */}
                  {fileName && (
                    <div style={{ marginTop: '20px' }}> {/* Adds space between the buttons */}
                      <Button
                        onClick={handleApplyClick}
                        className="apply-btn file-name"
                        variant="contained"
                        fullWidth
                      >
                        Apply with Resume
                      </Button>
                    </div>
                  )}
                </div>
              </div>
              <div className="col-md-2 col-12 col-sm-12 col-lg-2"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Thank You Popup */}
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