import React, { useState, useEffect } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import TextField from "@mui/material/TextField";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "./components/AdminSidebar";
import Header from "./components/AdminHeader";
import axios from "axios";

const RegisteredStudents = () => {
    const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL;
    
    const [students, setStudents] = useState([]);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [editStudent, setEditStudent] = useState({
        id: "",
        name: "",
        email: "",
    });
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [studentToDelete, setStudentToDelete] = useState(null);

    useEffect(() => {
        // Fetch students from the backend API
        const fetchStudents = async () => {
            try {
                const response = await axios.get(`${BACK_END_URI}/admin/list-students`);
                setStudents(response.data);
            } catch (error) {
                console.error('Error fetching students:', error);
            }
        };
        fetchStudents();
    }, []);

    const handleEdit = (student) => {
        setEditStudent({
            id: student._id,
            name: student.name,
            email: student.email,
        });
        setOpenEditDialog(true);
    };

    const handleEditSave = async () => {
        try {
            const response = await axios.put(`${BACK_END_URI}/admin/students/${editStudent.id}`, {
                name: editStudent.name,
                email: editStudent.email,
            });

            setStudents(students.map(student => 
                student._id === editStudent.id ? { ...student, name: editStudent.name, email: editStudent.email } : student
            ));
            setOpenEditDialog(false);
            alert('Student updated successfully');
        } catch (error) {
            console.error('Error updating student:', error);
            alert('Error updating student');
        }
    };

    const handleDelete = async () => {
        try {
            await axios.delete(`${BACK_END_URI}/admin/students/${studentToDelete}`);
            setStudents(students.filter(student => student._id !== studentToDelete));
            setOpenDeleteDialog(false);
            alert('Student deleted successfully');
        } catch (error) {
            console.error('Error deleting student:', error);
            alert('Error deleting student');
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
                        <h2 className="text-center mb-4">Registered Students</h2>
                        {students.length === 0 ? (
                            <p className="text-center">No students found.</p>
                        ) : (
                            <table className="table table-striped">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Student Name</th>
                                        <th>Email</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {students.map((student, index) => (
                                        <tr key={student._id}>
                                            <td>{index + 1}</td>
                                            <td>{student.name}</td>
                                            <td>{student.email}</td>
                                            <td>
                                                <button className="btn btn-primary btn-sm me-2" onClick={() => handleEdit(student)}>Edit</button>
                                                <button className="btn btn-danger btn-sm" onClick={() => {
                                                    setStudentToDelete(student._id);
                                                    setOpenDeleteDialog(true);
                                                }}>Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>

            {/* Edit Student Dialog */}
            <Dialog open={openEditDialog} onClose={() => setOpenEditDialog(false)}>
                <DialogContent>
                    <TextField
                        label="Name"
                        fullWidth
                        margin="normal"
                        value={editStudent.name}
                        onChange={(e) => setEditStudent({ ...editStudent, name: e.target.value })}
                    />
                    <TextField
                        label="Email"
                        fullWidth
                        margin="normal"
                        value={editStudent.email}
                        onChange={(e) => setEditStudent({ ...editStudent, email: e.target.value })}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenEditDialog(false)} color="secondary">Cancel</Button>
                    <Button onClick={handleEditSave} color="primary">Save</Button>
                </DialogActions>
            </Dialog>

            {/* Delete Student Confirmation Dialog */}
            <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
                <DialogContent>
                    <p>Are you sure you want to delete this student?</p>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDeleteDialog(false)} color="secondary">Cancel</Button>
                    <Button onClick={handleDelete} color="primary">Confirm</Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default RegisteredStudents;
