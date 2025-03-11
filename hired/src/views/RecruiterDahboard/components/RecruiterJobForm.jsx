import React, { useState } from "react";
import { FaSave, FaTimes } from "react-icons/fa";
import SkillsInput from "../../CreateJob/components/SkillsInput";

const RecruiterJobForm = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    location: "",
    type: "Full-time",
    skills: "",
    description: "",
    salary: "",
    status: "Active",
    posted: new Date().toISOString().split('T')[0],
    applicants: 0,
    isUniversitySpecific: false,
    selectedUniversities: []
  });

  const [errors, setErrors] = useState({});

  // Mock universities data - in a real app this would come from an API
  const universities = [
    { id: 1, name: "University of California, Berkeley" },
    { id: 2, name: "Stanford University" },
    { id: 3, name: "Massachusetts Institute of Technology" },
    { id: 4, name: "Harvard University" },
    { id: 5, name: "University of Michigan" },
    { id: 6, name: "New York University" }
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === "checkbox") {
      setFormData(prev => ({
        ...prev,
        [name]: checked,
        // Reset selected universities when unchecking the box
        ...(name === "isUniversitySpecific" && !checked ? { selectedUniversities: [] } : {})
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    // Clear error for this field if it exists
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const handleSkillsChange = (skillsValue) => {
    setFormData(prev => ({
      ...prev,
      skills: skillsValue
    }));
    
    // Clear error for skills if it exists
    if (errors.skills) {
      setErrors(prev => ({
        ...prev,
        skills: ""
      }));
    }
  };

  const handleUniversityToggle = (universityId) => {
    setFormData(prev => {
      // Check if university is already selected
      const isSelected = prev.selectedUniversities.some(uni => uni.id === universityId);
      let updatedUniversities;
      
      if (isSelected) {
        // Remove university if already selected
        updatedUniversities = prev.selectedUniversities.filter(uni => uni.id !== universityId);
      } else {
        // Add university if not selected
        const universityToAdd = universities.find(uni => uni.id === universityId);
        updatedUniversities = [...prev.selectedUniversities, universityToAdd];
      }
      
      return {
        ...prev,
        selectedUniversities: updatedUniversities
      };
    });
    
    // Clear error for selectedUniversities if it exists
    if (errors.selectedUniversities) {
      setErrors(prev => ({
        ...prev,
        selectedUniversities: ""
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) newErrors.title = "Job title is required";
    if (!formData.company.trim()) newErrors.company = "Company name is required";
    if (!formData.location.trim()) newErrors.location = "Location is required";
    if (!formData.skills.trim()) newErrors.skills = "At least one skill is required";
    if (!formData.description.trim()) newErrors.description = "Description is required";
    if (!formData.salary.trim()) newErrors.salary = "Salary range is required";
    
    if (formData.isUniversitySpecific && formData.selectedUniversities.length === 0) {
      newErrors.selectedUniversities = "Please select at least one university";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      // Generate a new ID in a real app this would be handled by the backend
      const newJob = {
        ...formData,
        id: Date.now()
      };
      
      onSave(newJob);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="job-modal">
        <div className="job-modal-content">
          <h3>Post New Job</h3>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Job Title:</label>
              <input
                type="text"
                name="title"
                className={`form-control ${errors.title ? 'is-invalid' : ''}`}
                value={formData.title}
                onChange={handleChange}
              />
              {errors.title && <div className="invalid-feedback">{errors.title}</div>}
            </div>
            
            <div className="mb-3">
              <label className="form-label">Company:</label>
              <input
                type="text"
                name="company"
                className={`form-control ${errors.company ? 'is-invalid' : ''}`}
                value={formData.company}
                onChange={handleChange}
              />
              {errors.company && <div className="invalid-feedback">{errors.company}</div>}
            </div>
            
            <div className="mb-3">
              <label className="form-label">Required Skills:</label>
              <div className={errors.skills ? 'is-invalid' : ''}>
                <SkillsInput 
                  value={formData.skills}
                  onChange={handleSkillsChange}
                />
              </div>
              {errors.skills && <div className="invalid-feedback">{errors.skills}</div>}
            </div>
            
            <div className="mb-3">
              <label className="form-label">Salary Range:</label>
              <input
                type="text"
                name="salary"
                className={`form-control ${errors.salary ? 'is-invalid' : ''}`}
                value={formData.salary}
                onChange={handleChange}
                placeholder="e.g., $50,000 - $70,000"
              />
              {errors.salary && <div className="invalid-feedback">{errors.salary}</div>}
            </div>
            
            <div className="mb-3">
              <label className="form-label">Job Description:</label>
              <textarea
                name="description"
                className={`form-control ${errors.description ? 'is-invalid' : ''}`}
                value={formData.description}
                onChange={handleChange}
                rows="4"
              />
              {errors.description && <div className="invalid-feedback">{errors.description}</div>}
            </div>
            
            <div className="mb-3">
              <label className="form-label">Location:</label>
              <input
                type="text"
                name="location"
                className={`form-control ${errors.location ? 'is-invalid' : ''}`}
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g., Remote, New York, NY"
              />
              {errors.location && <div className="invalid-feedback">{errors.location}</div>}
            </div>
            
            <div className="mb-3">
              <label className="form-label">Job Type:</label>
              <select
                name="type"
                className="form-control"
                value={formData.type}
                onChange={handleChange}
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
            </div>
            
            <div className="mb-3">
              <label className="form-label">Status:</label>
              <select
                name="status"
                className="form-control"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Active">Active</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            
            <div className="mb-3">
              <div className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="isUniversitySpecific"
                  name="isUniversitySpecific"
                  checked={formData.isUniversitySpecific}
                  onChange={handleChange}
                />
                <label className="form-check-label" htmlFor="isUniversitySpecific">
                  This job is for specific universities only
                </label>
              </div>
            </div>
            
            {formData.isUniversitySpecific && (
              <div className="mb-3">
                <label className="form-label">Select Universities:</label>
                <div className={`border rounded p-2 ${errors.selectedUniversities ? 'border-danger' : ''}`}>
                  {universities.map(uni => (
                    <div key={uni.id} className="form-check mb-1">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        id={`uni-${uni.id}`}
                        checked={formData.selectedUniversities.some(selectedUni => selectedUni.id === uni.id)}
                        onChange={() => handleUniversityToggle(uni.id)}
                      />
                      <label className="form-check-label" htmlFor={`uni-${uni.id}`}>
                        {uni.name}
                      </label>
                    </div>
                  ))}
                </div>
                {formData.selectedUniversities.length > 0 && (
                  <div className="mt-2 small">
                    <strong>Selected:</strong> {formData.selectedUniversities.map(uni => uni.name).join(', ')}
                  </div>
                )}
                {errors.selectedUniversities && (
                  <div className="text-danger small mt-1">{errors.selectedUniversities}</div>
                )}
              </div>
            )}
            
            <div className="modal-buttons">
              <button type="submit" className="btn btn-success">
                <FaSave /> Post Job
              </button>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                <FaTimes /> Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RecruiterJobForm;