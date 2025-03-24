import React, { useState, useEffect } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import TextField from "@mui/material/TextField";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "./components/AdminSidebar";
import Header from "./components/AdminHeader";

const RegisteredEmployers = () => {
    const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL;

    const [recruiters, setRecruiters] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [editRecruiter, setEditRecruiter] = useState({
        _id: '',
        name: '',
        email: '',
        company: ''
    });

    useEffect(() => {
        // Fetch the recruiters from the backend API
        const fetchRecruiters = async () => {
          try {
            const response = await fetch(`${BACK_END_URI}/admin/list-recruiters`);
            const data = await response.json();
            setRecruiters(data);
          } catch (error) {
            console.error('Error fetching recruiters:', error);
          }
        };
        fetchRecruiters();
    }, []);

    // Handle Edit button click
    const handleEdit = (id) => {
        const recruiterToEdit = recruiters.find((recruiter) => recruiter._id === id);
        setEditRecruiter(recruiterToEdit);
        setOpenDialog(true);
    };

    // Handle Delete button click
    const handleDelete = async (id) => {
        try {
            await fetch(`${BACK_END_URI}/admin/recruiters/${id}`, { method: 'DELETE' });
            setRecruiters(recruiters.filter((recruiter) => recruiter._id !== id));
            alert('Recruiter deleted successfully');
        } catch (error) {
            console.error('Error deleting recruiter:', error);
        }
    };

    // Handle input changes in the edit form
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setEditRecruiter((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Handle the form submission to update recruiter details
    const handleSaveChanges = async () => {
        try {
            const response = await fetch(`${BACK_END_URI}/admin/recruiters/${editRecruiter._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(editRecruiter),
            });
            const updatedRecruiter = await response.json();
            setRecruiters(recruiters.map((recruiter) => recruiter._id === updatedRecruiter._id ? updatedRecruiter : recruiter));
            setOpenDialog(false);
            alert('Recruiter details updated successfully');
        } catch (error) {
            console.error('Error updating recruiter:', error);
        }
    };

    return (
        <div className="student-dashboard">
            <div className="header-container" style={{ position: 'relative' }}>
                <Header />
            </div>

            <div className="main d-flex container-fluid">
                <div className="sidebarWrapper">
                    <AdminSidebar />
                </div>
            </div>

            <div className="right-content">
                <div className="right-content-header" style={{ backgroundColor: "none" }} data-aos="fade-right">
                    <div className="container mt-5">
                        <h2 className="text-center mb-4">Registered Employers</h2>
                        {recruiters.length === 0 ? (
                            <p className="text-center">No Employers found.</p>
                        ) : (
                            <table className="table table-striped">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Employer Name</th>
                                        <th>Company</th>
                                        <th>Email</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recruiters.map((recruiter, index) => (
                                        <tr key={recruiter._id}>
                                            <td>{index + 1}</td>
                                            <td>{recruiter.name}</td>
                                            <td>{recruiter.company}</td>
                                            <td>{recruiter.email}</td>
                                            <td>
                                                <button className="btn btn-primary btn-sm me-2" onClick={() => handleEdit(recruiter._id)}>Edit</button>
                                                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(recruiter._id)}>Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>

            {/* Edit Recruiter Dialog */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
                <DialogContent>
                    <h3>Edit Recruiter</h3>
                    <TextField
                        label="Employer Name"
                        fullWidth
                        margin="normal"
                        name="name"
                        value={editRecruiter.name}
                        onChange={handleInputChange}
                    />
                    <TextField
                        label="Email"
                        fullWidth
                        margin="normal"
                        name="email"
                        value={editRecruiter.email}
                        onChange={handleInputChange}
                    />
                    <TextField
                        label="Company"
                        fullWidth
                        margin="normal"
                        name="company"
                        value={editRecruiter.company}
                        onChange={handleInputChange}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)} color="primary">
                        Cancel
                    </Button>
                    <Button onClick={handleSaveChanges} color="primary">
                        Save Changes
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default RegisteredEmployers;
