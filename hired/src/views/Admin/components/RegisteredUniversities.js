import React, { useState, useEffect } from "react";
import axios from "axios"; // Import axios
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import TextField from "@mui/material/TextField";
import DialogTitle from "@mui/material/DialogTitle";
import { useNavigate } from "react-router-dom";

const RegisteredUniversities = () => {
    const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL;
    
    const [universities, setUniversities] = useState([]);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [editUniversity, setEditUniversity] = useState({ id: "", name: "", email: "" });
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [deleteUniversityId, setDeleteUniversityId] = useState(null);

    useEffect(() => {
        // Fetch universities from the backend API using axios
        const fetchUniversities = async () => {
            try {
                const response = await axios.get(`${BACK_END_URI}/admin/list-universities`);
                setUniversities(response.data); // Set the universities data
            } catch (error) {
                console.error('Error fetching universities:', error);
            }
        };
        fetchUniversities();
    }, []);

    const handleEdit = (university) => {
        setEditUniversity({
            id: university._id,
            name: university.name,
            email: university.email,
        });
        setOpenEditDialog(true);
    };

    const handleEditClose = () => {
        setOpenEditDialog(false);
    };

    const handleEditSave = async () => {
        try {
            await axios.put(`${BACK_END_URI}/admin/universities/${editUniversity.id}`, {
                name: editUniversity.name,
                email: editUniversity.email,
            });
            // Update universities state with the edited university
            setUniversities(universities.map((university) =>
                university._id === editUniversity.id ? { ...university, name: editUniversity.name, email: editUniversity.email } : university
            ));
            setOpenEditDialog(false);
            alert('University updated successfully');
        } catch (error) {
            console.error('Error updating university:', error);
        }
    };

    const handleDeleteDialogOpen = (id) => {
        setDeleteUniversityId(id);
        setOpenDeleteDialog(true);
    };

    const handleDeleteDialogClose = () => {
        setOpenDeleteDialog(false);
    };

    const handleDelete = async () => {
        try {
            await axios.delete(`${BACK_END_URI}/admin/universities/${deleteUniversityId}`);
            setUniversities(universities.filter((university) => university._id !== deleteUniversityId));
            setOpenDeleteDialog(false);
            alert('University deleted successfully');
        } catch (error) {
            console.error('Error deleting university:', error);
        }
    };

    return (
        <div className="right-content">
            <div className="right-content-header" style={{ backgroundColor: "none" }} data-aos="fade-right">
                <div className="container mt-5">
                    <h2 className="text-center mb-4">Registered Universities</h2>
                    {universities.length === 0 ? (
                        <p className="text-center">No universities found.</p>
                    ) : (
                        <table className="table table-striped">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>University Name</th>
                                    <th>Email</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {universities.map((university, index) => (
                                    <tr key={university._id}>
                                        <td>{index + 1}</td>
                                        <td>{university.name}</td>
                                        <td>{university.email}</td>
                                        <td>
                                            <button className="btn btn-primary btn-sm me-2" onClick={() => handleEdit(university)}>Edit</button>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleDeleteDialogOpen(university._id)}>Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Edit University Dialog */}
            <Dialog open={openEditDialog} onClose={handleEditClose}>
                <DialogTitle>Edit University</DialogTitle>
                <DialogContent>
                    <TextField
                        label="University Name"
                        fullWidth
                        margin="normal"
                        value={editUniversity.name}
                        onChange={(e) => setEditUniversity({ ...editUniversity, name: e.target.value })}
                    />
                    <TextField
                        label="Email"
                        fullWidth
                        margin="normal"
                        value={editUniversity.email}
                        onChange={(e) => setEditUniversity({ ...editUniversity, email: e.target.value })}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleEditClose} color="primary">Cancel</Button>
                    <Button onClick={handleEditSave} color="primary">Save</Button>
                </DialogActions>
            </Dialog>

            {/* Delete University Confirmation Dialog */}
            <Dialog open={openDeleteDialog} onClose={handleDeleteDialogClose}>
                <DialogTitle>Confirm Deletion</DialogTitle>
                <DialogContent>
                    Are you sure you want to delete this university?
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleDeleteDialogClose} color="primary">Cancel</Button>
                    <Button onClick={handleDelete} color="secondary">Delete</Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default RegisteredUniversities;
