import React, { useState, useEffect, useRef } from "react";
import { FaSave, FaTimes, FaSyncAlt } from "react-icons/fa";
import SkillsInput from "../../CreateJob/components/SkillsInput";
import axios from "axios";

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
    applicantCount: 0,
    isUniversitySpecific: false,
    selectedUniversities: []
  });

  const [errors, setErrors] = useState({});
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const isSubmitting = useRef(false); // Use ref to track submission state

  const token = localStorage.getItem("recruiterToken");

  // Fetch universities that the recruiter has access to
  useEffect(() => {
    const fetchAccessibleUniversities = async () => {
      try {
        setLoading(true);
        
        // First, get all access requests for the current recruiter
        const accessRequestsResponse = await axios.get(
          `${process.env.REACT_APP_BACK_END_API_URL}/api/access-requests`, 
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`
            }
          }
        );
        
        // Filter for approved access requests only (status = 1)
        const approvedRequests = accessRequestsResponse.data.filter(request => request.status === 1);
        
        if (approvedRequests.length === 0) {
          setUniversities([]);
          setLoading(false);
          return;
        }
        
        // Extract university data from approved requests
        const accessibleUniversities = approvedRequests.map(request => ({
          id: request.university._id,
          name: request.university.name
        }));
        
        setUniversities(accessibleUniversities);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching accessible universities:", error);
        setApiError("Failed to load universities. Please try again later.");
        setLoading(false);
      }
    };

    fetchAccessibleUniversities();
  }, []);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Prevent duplicate submissions
    if (isSubmitting.current) {
      return;
    }
    
    if (validateForm()) {
      setLoading(true);
      setApiError("");
      isSubmitting.current = true; // Mark as submitting
      
      try {
        // Prepare the job data
        const jobData = {
          ...formData,
          // Convert selectedUniversities to array of IDs for API
          selectedUniversities: formData.isUniversitySpecific 
            ? formData.selectedUniversities.map(uni => uni.id) 
            : []
        };
        
        // Send the POST request to create the job
        const response = await axios.post(
          `${process.env.REACT_APP_BACK_END_API_URL}/api/recruiter/jobs`, 
          jobData, 
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`
            }
          }
        );
        
         
        // Close the form modal
        onClose();
      } catch (error) {
        console.error("Error creating job:", error);
        setApiError(error.response?.data?.message || "Failed to create job. Please try again.");
      } finally {
        setLoading(false);
        isSubmitting.current = false; // Reset submission state regardless of outcome
      }
    }
  };

  return (
    <div className="modal-overlay">
      <div className="job-modal">
        <div className="job-modal-content">
          <h3>Post New Job</h3>
          
          {apiError && (
            <div className="alert alert-danger" role="alert">
              {apiError}
            </div>
          )}
          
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
                {loading ? (
                  <div className="text-center p-3">
                    <FaSyncAlt className="spinner" /> Loading universities...
                  </div>
                ) : (
                  <div className={`border rounded p-2 ${errors.selectedUniversities ? 'border-danger' : ''}`}>
                    {universities.length > 0 ? (
                      universities.map(uni => (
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
                      ))
                    ) : (
                      <div className="text-muted">You don't have access to any universities. Please request access first.</div>
                    )}
                  </div>
                )}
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
              <button 
                type="submit" 
                className="btn btn-success" 
                disabled={loading || isSubmitting.current}
              >
                {loading ? (
                  <>
                    <FaSyncAlt className="spinner" /> Posting...
                  </>
                ) : (
                  <>
                    <FaSave /> Post Job
                  </>
                )}
              </button>
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={onClose}
                disabled={loading || isSubmitting.current}
              >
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