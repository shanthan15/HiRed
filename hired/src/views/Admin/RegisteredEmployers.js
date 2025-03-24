import React, { useState, useEffect } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "./components/AdminSidebar";
import Header from "./components/AdminHeader";

const RegisteredEmployers = (selectedJobId) => {
    const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL;
    
    const [universities, setUniversities] = useState([
        { id: 1, name: 'Dalhousie University', location: 'Halifax, NS', website: 'https://www.dal.ca' },
        { id: 2, name: 'University of Toronto', location: 'Toronto, ON', website: 'https://www.utoronto.ca' },
        { id: 3, name: 'University of British Columbia', location: 'Vancouver, BC', website: 'https://www.ubc.ca' },
        { id: 4, name: 'McGill University', location: 'Montreal, QC', website: 'https://www.mcgill.ca' },
        { id: 5, name: 'University of Alberta', location: 'Edmonton, AB', website: 'https://www.ualberta.ca' }
      ]);
    
      useEffect(() => {
        // Replace with your API endpoint to fetch universities
        const fetchUniversities = async () => {
          try {
            const response = await fetch('/api/universities');
            const data = await response.json();
            setUniversities(data);
          } catch (error) {
            console.error('Error fetching universities:', error);
          }
        };
        fetchUniversities();
      }, []);
    
      const handleEdit = (id) => {
        alert(`Edit university with ID: ${id}`);
        // Implement edit functionality here
      };
    
      const handleDelete = async (id) => {
        try {
          await fetch(`/api/universities/${id}`, { method: 'DELETE' });
          setUniversities(universities.filter((university) => university.id !== id));
          alert('University deleted successfully');
        } catch (error) {
          console.error('Error deleting university:', error);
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
          {universities.length === 0 ? (
            <p className="text-center">No Employers found.</p>
          ) : (
            <table className="table table-striped">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Student Name</th>
                  <th>Location</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {universities.map((university, index) => (
                  <tr key={university.id}>
                    <td>{index + 1}</td>
                    <td>{university.name}</td>
                    <td>{university.location}</td>
                    <td>
                      <button className="btn btn-primary btn-sm me-2" onClick={() => handleEdit(university.id)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(university.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
             </div>
        </div>
        
  </div>
       
      );
};

export default RegisteredEmployers;