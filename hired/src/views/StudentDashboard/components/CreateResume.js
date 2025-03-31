import React, { useState, useEffect } from "react";
import axios from "axios";
import resume from "../../../assets/resume.pdf";
import {useResume } from "../../../contexts/resumeContext";
import { useLocation, useNavigate } from "react-router-dom";
 
const CreateResume = () => {
  const { state } = useResume();
  console.log(state.experience[0]);
 
  const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL
  const [formData, setFormData] = useState({
    user: "username",
    name: state.personalInfo.name || "",
    linkedin: state.personalInfo.linkedin || "",
    phone: state.personalInfo.phone || "",
    email: state.personalInfo.email || "",
    location: state.personalInfo.location || "",
    summary: state.personalInfo.summary || "",
    education: state.education && state.education[0] && state.education[0].length > 0
      ? state.education[0].map((edu) => ({
          institution: edu.school || "",
          location: "",
          startDate: edu.starts_at ? `${edu.starts_at.year}-${String(edu.starts_at.month).padStart(2, "0")}-${String(edu.starts_at.day).padStart(2, "0")}` : "",
          endDate: edu.ends_at ? `${edu.ends_at.year}-${String(edu.ends_at.month).padStart(2, "0")}-${String(edu.ends_at.day).padStart(2, "0")}` : "",
          currentlyStudying: false,
        })) : [{
          institution: "",
          location: "",
          startDate: "",
          endDate: "",
          currentlyStudying: false,
        }],
    
    experience: state.experience && state.experience[0] && state.experience[0].length > 0
      ? state.experience[0].map((exp) => ({
          organization: exp.company || "",
          role: exp.title || "",
          location: exp.location || "",
          startDate: exp.starts_at ? `${exp.starts_at.year}-${String(exp.starts_at.month).padStart(2, "0")}-${String(exp.starts_at.day).padStart(2, "0")}` : "",
          endDate: exp.ends_at ? `${exp.ends_at.year}-${String(exp.ends_at.month).padStart(2, "0")}-${String(exp.ends_at.day).padStart(2, "0")}` : "",
          currentlyWorking: false,
          responsibilities: Array.isArray(exp.description) ? exp.description : [exp.description || ""],
        })) : [{
          organization: "",
          role: "",
          location: "",
          startDate: "",
          endDate: "",
          currentlyWorking: false,
          responsibilities: [""],
        }],
    
    projects: state.projects && state.projects[0] && state.projects[0].length > 0
      ? state.projects[0].map((proj) => ({
          title: proj.title || "",
          technologies: proj.technologies || "",
          link: proj.url || "",
          startDate: proj.starts_at ? `${proj.starts_at.year}-${String(proj.starts_at.month).padStart(2, "0")}-${String(proj.starts_at.day).padStart(2, "0")}` : "",
          endDate: proj.ends_at ? `${proj.ends_at.year}-${String(proj.ends_at.month).padStart(2, "0")}-${String(proj.ends_at.day).padStart(2, "0")}` : "",
          description: Array.isArray(proj?.description) ? proj.description : [proj.description || ""],
        })) : [{
          title: "",
          technologies: "",
          link: "",
          startDate: "",
          endDate: "",
          description: [""],
        }],
    
        skills: state.skills && Array.isArray(state.skills) ? state.skills : state.skills ? [state.skills] : [""],
 
  });
  
 
  const [errors, setErrors] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false); // Loading state
  const [errorMessage, setErrorMessage] = useState(""); // To hold any error messages
  const [previewUrl, setPreviewUrl] = useState(""); // URL for the resume preview
  const [isPreview, setIsPreview] = useState(false); // Whether to show preview or not
 
  // Regular expressions for validation
  const phoneRegex = /^\+?[1-9]\d{1,14}$/;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/; // Basic email validation
  const titleRegex = /\d/; // Title should not contain any digits
 
  const location = useLocation();
  const navigate = useNavigate();
  // const jobId = location.state?.jobId;
  const { state: locationState } = useLocation();
  const [jobId] = useState(() => {
    const id = locationState?.jobId || sessionStorage.getItem("jobIdForApplication");
    return id;
  });
  const [isRecruiterJob] = useState(() => {
    return locationState?.isRecruiterJob || 
      (sessionStorage.getItem("isRecruiterJob") === 'true');
  });
  useEffect(() => {
    console.log("Job ID from route state:", jobId); // Debug log
  }, [jobId]);
 
 
  const validateForm = () => {
    const newErrors = {};
 
    // Basic validation
    if (!formData.name) newErrors.name = "Name is required";
    if (!formData.phone) newErrors.phone = "Phone is required";
    else if (!phoneRegex.test(formData.phone)) newErrors.phone = "Phone must be in the format xxx-xxx-xxxx";
 
    if (!formData.email) newErrors.email = "Email is required";
    else if (!emailRegex.test(formData.email)) newErrors.email = "Invalid email format";
 
    if (!formData.location) newErrors.location = "Location is required";
    if (!formData.summary) newErrors.summary = "Summary is required";
 
    formData.education.forEach((item, index) => {
      if (!item.institution) newErrors[`educationInstitution-${index}`] = "Institution is required";
      if (!item.startDate) newErrors[`educationStartDate-${index}`] = "Start date is required";
      if (!item.location) newErrors[`educationLocation-${index}`] = "Location is required";
    });
 
    formData.experience.forEach((item, index) => {
      if (!item.organization) newErrors[`experienceOrganization-${index}`] = "Organization is required";
      if (!item.startDate) newErrors[`experienceStartDate-${index}`] = "Start date is required";
      if (!item.location) newErrors[`experienceLocation-${index}`] = "Location is required";
      if (!item.role) newErrors[`experienceRole-${index}`] = "Role is required";
      item.responsibilities.forEach((responsibility, resIndex) => {
        if (!responsibility) newErrors[`experienceResponsibilities-${index}-${resIndex}`] = "Responsibility is required";
      });
    });
 
    formData.projects.forEach((item, index) => {
      if (!item.title) newErrors[`projectsTitle-${index}`] = "Project title is required";
      else if (titleRegex.test(item.title)) newErrors[`projectsTitle-${index}`] = "Title should not contain numbers";
 
      if (!item.technologies) newErrors[`projectsTechnologies-${index}`] = "Technologies are required";
      if (!item.link) newErrors[`projectsLink-${index}`] = "Project link is required";
      if (!item.startDate) newErrors[`projectsStartDate-${index}`] = "Start date is required";
      if (!item.endDate) newErrors[`projectsEndDate-${index}`] = "End date is required";
      item.description.forEach((description, descIndex) => {
        if (!description) newErrors[`projectsDescriptions-${index}-${descIndex}`] = "Description is required";
      });
    });
 
    formData.skills.forEach((skill, index) => {
      if (!skill) newErrors[`skills-${index}`] = "Skill is required";
    });
 
    return newErrors;
  };
 
  const handleChange = (e, index, section, field, resIndex) => {
    if (section) {
      if (section === "skills") {
        const updatedSkills = [...formData.skills];
        updatedSkills[index] = e.target.value;
        setFormData({ ...formData, skills: updatedSkills });
      } else if (section === "experience" && field === "responsibilities") {
        const updatedExperience = [...formData.experience];
        updatedExperience[index].responsibilities[resIndex] = e.target.value;
        setFormData({ ...formData, experience: updatedExperience });
      } else if (section === "projects" && field === "description") {
        const updatedProjects = [...formData.projects];
        updatedProjects[index].description[resIndex] = e.target.value;
        setFormData({ ...formData, projects: updatedProjects });
      } else {
        const updatedSection = [...formData[section]];
        updatedSection[index][field] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
 
        // If the checkbox is checked, disable endDate
        if (field === "currentlyStudying" || field === "currentlyWorking") {
          if (e.target.checked) {
            updatedSection[index].endDate = "";  // Clear the endDate if currently studying or working
          }
        }
 
        setFormData({ ...formData, [section]: updatedSection });
      }
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
    }
  };
 
  const addField = (section, index) => {
    if (section === "responsibilities") {
      const updatedExperience = [...formData.experience];
      updatedExperience[index].responsibilities.push("");
      setFormData({ ...formData, experience: updatedExperience });
    } else if (section === "description") {
      const updatedProjects = [...formData.projects];
      updatedProjects[index].description.push("");
      setFormData({ ...formData, projects: updatedProjects });
    } else {
      const newEntry = section === "education" ? { institution: "", location: "", startDate: "", endDate: "", currentlyStudying: false } :
                       section === "experience" ? { organization: "", role: "", location: "", startDate: "", endDate: "", currentlyWorking: false, responsibilities: [""] } :
                       { title: "", technologies: "", link: "", description: [""], startDate: "", endDate: "" };
      setFormData({ ...formData, [section]: [...formData[section], newEntry] });
    }
  };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    const formErrors = validateForm();
    setErrors(formErrors);
    // console.log("Form data", formData);
  
    if (Object.keys(formErrors).length === 0) {
      setLoading(true);
      setErrorMessage("");
  
      try {
        const response = await axios.post(`${BACK_END_URI}/resumes/generate`, formData, {
          headers: {
            'Content-Type': 'application/json',
          },
          responseType: 'blob' // Important for handling binary data
        });
  
        setLoading(false);
        // console.log(response.data);
  
        const url = window.URL.createObjectURL(new Blob([response.data]));
        setPreviewUrl(url); // Set the preview URL here
        setIsPreview(true); // Show the preview modal
  
        // Create a URL for the Blob response
        const fileURL = URL.createObjectURL(response.data);
  
        // Open the PDF in a new tab
        window.open(fileURL, '_blank');
  
        // Trigger the download directly
        const link = document.createElement('a');
        link.href = fileURL;
        // console.log(link.href);
        link.download = 'resume.pdf';
        link.click(); // Only call click once to trigger the download
  
        console.log("Form submitted successfully");
  
        // Show success modal
        setShowModal(true);
        setTimeout(() => setShowModal(false), 3000); // Hide the modal after 3 seconds
      } catch (error) {
        setLoading(false);
        setErrorMessage("There was an error submitting the form. Please try again.");
        console.error("There was an error submitting the form", error);
  
        // Show error modal
        setShowModal(true);
      }
    }
  };
  
  const handleDownload = async () => {
    try {  
      // Trigger the download after previewing
      const link = document.createElement("a");
      link.href = previewUrl;
      link.setAttribute("download", "resume.pdf");
      document.body.appendChild(link);
      link.click();
      link.remove();
  
      const token = localStorage.getItem("studentAuthToken");
      const storedJobId = sessionStorage.getItem("jobIdForApplication");
      const isRecruiter = sessionStorage.getItem("isRecruiterJob") === 'true';
  
      if (storedJobId && token) {
        // Determine endpoint based on job type
        const endpoint = isRecruiter
          ? `${BACK_END_URI}/api/recruiter-apply/recruiter-jobs/${storedJobId}/apply`
          : `${BACK_END_URI}/student/jobs/${storedJobId}/apply`;
  
        // Prepare payload based on job type
        const payload = isRecruiter 
          ? { resumePath: previewUrl } // Send resume URL for recruiter jobs
          : {}; // Normal jobs might not need payload
  
        const response = await axios.post(
          endpoint,
          payload,
          { 
            headers: { 
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            } 
          }
        );
  
        console.log("Application successful:", response.data);
        
        // Cleanup storage after successful application
        sessionStorage.removeItem("jobIdForApplication");
        sessionStorage.removeItem("isRecruiterJob");
      }
  
      // Redirect to applied jobs
      navigate("/applied-jobs");
  
    } catch (error) {
      console.error("Application failed:", error);
      
      // Handle specific error cases
      let errorMessage = "Application failed. Please try again.";
      if (error.response) {
        if (error.response.status === 400) {
          errorMessage = "You've already applied to this position";
        } else if (error.response.status === 404) {
          errorMessage = "Job listing not found";
        } else if (error.response.data?.message) {
          errorMessage = error.response.data.message;
        }
      }
      
      setErrorMessage(errorMessage);
      setShowModal(true);
      setTimeout(() => setShowModal(false), 5000);
    }
  };
 
  return (
    <div>
      <div className="right-content">
        <div className="right-content-header" data-aos="fade-right">
          <div className="container mt-4">
            <h2>User Information Form</h2>
            <form onSubmit={handleSubmit}>
              {/* Basic Information */}
              {/* Loading spinner */}
              
              <div className="row mb-3">
                <div className="col-md-4 col-12 col-sm-12 col-lg-4">
                  <label className="form-label create-resume-label">Name</label>
                  <input type="text" className="form-control create-resume-input-box" name="name" value={formData.name} onChange={handleChange} />
                  {errors.name && <div className="text-danger">{errors.name}</div>}
                </div>
 
                <div className="col-md-4 col-12 col-sm-12 col-lg-4">
                  <label className="form-label create-resume-label">Phone</label>
                  <input type="text" className="form-control create-resume-input-box" name="phone" value={formData.phone} onChange={handleChange} />
                  {errors.phone && <div className="text-danger">{errors.phone}</div>}
                </div>
 
                <div className="col-md-4 col-12 col-sm-12 col-lg-4">
                  <label className="form-label create-resume-label">Email</label>
                  <input type="email" className="form-control create-resume-input-box" name="email" value={formData.email} onChange={handleChange} />
                  {errors.email && <div className="text-danger">{errors.email}</div>}
                </div>
              </div>
 
              <div className="row mb-3">
               
 
                <div className="col-md-12 col-12 col-sm-12 col-lg-12">
                  <label className="form-label create-resume-label">Location</label>
                  <input type="text" className="form-control create-resume-input-box" name="location" value={formData.location} onChange={handleChange} />
                  {errors.location && <div className="text-danger">{errors.location}</div>}
                </div>
              </div>
 
              <div className="row mb-3">
                <div className="mb-3">
                  <label className="form-label">Linkedin</label>
                  <input type="text" className="form-control create-resume-input-box" name="linkedin" value={formData.linkedin} onChange={handleChange} />
                </div>
              </div>
 
              <div className="row mb-3">
                <div className="mb-3">
                  <label className="form-label">Summary</label>
                  <textarea className="form-control create-resume-input-box" name="summary" style={{ height: "100px" }} value={formData.summary} onChange={handleChange}></textarea>
                  {errors.summary && <div className="text-danger">{errors.summary}</div>}
                </div>
              </div>
 
              {/* Dynamic Sections */}
              {['education', 'experience', 'projects'].map((section) => (
                <div key={section} className="mb-3">
                  <h4 className="create-resume-h4">{section.charAt(0).toUpperCase() + section.slice(1)}</h4>
                  {formData[section].map((item, index) => (
                    <div key={index} className="mb-2 border p-3">
                      <div className="row">
                        {Object.keys(item).map((field) => (
                          (field !== 'currentlyStudying' && field !== 'currentlyWorking' && field !== 'responsibilities' && field !== 'description') && (
                            <div key={field} className="col-md-6 mb-2">
                              <label className="form-label">{field.charAt(0).toUpperCase() + field.slice(1)}</label>
                              <input
                                type={field.includes("Date") ? "date" : "text"}
                                className="form-control create-resume-input-box"
                                value={item[field]}
                                onChange={(e) => handleChange(e, index, section, field)}
                                disabled={(field === 'endDate' && (item.currentlyStudying || item.currentlyWorking))}  // Disable endDate if checkbox is checked
                              />
                              {errors[`${section}${field.charAt(0).toUpperCase() + field.slice(1)}-${index}`] &&
                                <div className="text-danger">
                                  {errors[`${section}${field.charAt(0).toUpperCase() + field.slice(1)}-${index}`]}
                                </div>
                              }
                            </div>
                          )
                        ))}
                      </div>
 
                      {/* Add checkboxes for 'currentlyStudying' and 'currentlyWorking' */}
                      {section === "education" && (
                        <div className="form-check">
                          <input
                            type="checkbox"
                            className="form-check-input"
                            checked={item.currentlyStudying}
                            onChange={(e) => handleChange(e, index, section, "currentlyStudying")}
                          />
                          <label className="form-check-label">Currently studying here</label>
                        </div>
                      )}
 
                      {section === "experience" && (
                        <>
                          <div className="form-check">
                            <input
                              type="checkbox"
                              className="form-check-input"
                              checked={item.currentlyWorking}
                              onChange={(e) => handleChange(e, index, section, "currentlyWorking")}
                            />
                            <label className="form-check-label">Currently work here</label>
                          </div>
                          <div className="mt-3">
                            <h5>Responsibilities</h5>
                            {item.responsibilities.map((responsibility, resIndex) => (
                              <div key={resIndex} className="mb-2">
                                <input
                                  type="text"
                                  className="form-control"
                                  value={responsibility}
                                  onChange={(e) => handleChange(e, index, section, "responsibilities", resIndex)}
                                />
                                {errors[`experienceResponsibilities-${index}-${resIndex}`] &&
                                  <div className="text-danger">
                                    {errors[`experienceResponsibilities-${index}-${resIndex}`]}
                                  </div>
                                }
                              </div>
                            ))}
                            <button type="button" className="btn btn-secondary" onClick={() => addField("responsibilities", index)}>Add Responsibility</button>
                          </div>
                        </>
                      )}
 
                      {section === "projects" && (
                        <div className="mt-3">
                          <h5>Descriptions</h5>
                          {item.description.map((description, descIndex) => (
                            <div key={descIndex} className="mb-2">
                              <input
                                type="text"
                                className="form-control"
                                value={description}
                                onChange={(e) => handleChange(e, index, section, "description", descIndex)}
                              />
                              {errors[`projectsDescriptions-${index}-${descIndex}`] &&
                                <div className="text-danger">
                                  {errors[`projectsDescriptions-${index}-${descIndex}`]}
                                </div>
                              }
                            </div>
                          ))}
                          <button type="button" className="btn btn-secondary" onClick={() => addField("description", index)}>Add Description</button>
                        </div>
                      )}
                    </div>
                  ))}
                  <button type="button" className="btn create-resume-btn edit-btn" onClick={() => addField(section)}>Add More</button>
                </div>
              ))}
 
              {/* Skills Section */}
              <div className="mb-3">
                <h4 className="create-resume-h4">Skills</h4>
                {formData.skills.map((skill, index) => (
                  <div key={index}>
                    <input
                      type="text"
                      className="form-control mb-2"
                      value={skill}
                      onChange={(e) => handleChange(e, index, 'skills', 0)}
                    />
                    {errors[`skills-${index}`] && <div className="text-danger">{errors[`skills-${index}`]}</div>}
                  </div>
                ))}
                <button type="button" className="btn edit-btn" onClick={() => setFormData({ ...formData, skills: [...formData.skills, ""] })}>Add Skill</button>
              </div>
 
              {loading && (
                <div className="text-center">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p>Generating your resume...</p>
                </div>
              )}
 
<button type="submit"  className="btn save-btn" disabled={loading}>
                {loading ? "Generating..." : "Generate Resume"}
              </button>
            </form>
          </div>
        </div>
      </div>
 
      {/* Modal for Preview */}
      {isPreview && (
  <div className="preview-modal">
    <div className="preview-modal-content">
      <h3>Preview Your Resume</h3>
      <iframe
        src={resume}
        width="100%"
        height="600px"
        title="Resume Preview"
      ></iframe>
      <button onClick={handleDownload} className="btn btn-primary">Apply For the job</button>
      <button onClick={() => setIsPreview(false)} className="btn btn-secondary">Close Preview</button>
    </div>
  </div>
)}
 
    </div>
  );
}
 
export default CreateResume;