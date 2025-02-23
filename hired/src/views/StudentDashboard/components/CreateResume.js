import React, { useState } from "react";
import axios from "axios";

const CreateResume = () => {
  const [formData, setFormData] = useState({
    user: "testing", //TODO: Need to add user id from authcontext once implemented.
    name: "",
    phone: "",
    email: "",
    linkedin: "",
    location: "",
    summary: "",
    education: [{ institution: "", location: "", startDate: "", endDate: "", currentlyStudying: false }],
    experience: [{ organization: "", role: "", location: "", startDate: "", endDate: "", currentlyWorking: false, responsibilities: [""] }],
    projects: [{ title: "", technologies: "", link: "", description: [""], startDate: "", endDate: "" }],
    skills: [""]
  });

  const [errors, setErrors] = useState({});
  const [showModal, setShowModal] = useState(false);

  // Regular expressions for validation
  const phoneRegex = /^\+?[1-9]\d{1,14}$/;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/; // Basic email validation
  const titleRegex = /\d/; // Title should not contain any digits

  const validateForm = () => {
    const newErrors = {};

    // Basic validation
    if (!formData.name) newErrors.name = "Name is required";
    if (!formData.phone) newErrors.phone = "Phone is required";
    else if (!phoneRegex.test(formData.phone)) newErrors.phone = "Phone must be in the format xxx-xxx-xxxx";

    if (!formData.email) newErrors.email = "Email is required";
    else if (!emailRegex.test(formData.email)) newErrors.email = "Invalid email format";

    if (!formData.linkedin) newErrors.linkedin = "LinkedIn is required";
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
    console.log("Form data", formData);

    if (Object.keys(formErrors).length === 0) {
      await axios.post("http://192.168.4.37:3001/resumes/generate", formData, {
        headers: {
          'Content-Type': 'application/json',
        },
        responseType: 'blob' // Important for handling binary data
      })
        .then(response => {
          const url = window.URL.createObjectURL(new Blob([response.data]));
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', 'resume.pdf'); // Specify the file name
          document.body.appendChild(link);
          link.click();
          link.remove();
          console.log("Form submitted successfully");

          // Show the modal
          setShowModal(true);
          setTimeout(() => setShowModal(false), 3000); // Hide the modal after 3 seconds
        })
        .catch(error => {
          console.error("There was an error submitting the form", error);
        });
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
                <div className="col-md-6 col-12 col-sm-12 col-lg-6">
                  <label className="form-label create-resume-label">LinkedIn</label>
                  <input type="text" className="form-control create-resume-input-box" name="linkedin" value={formData.linkedin} onChange={handleChange} />
                  {errors.linkedin && <div className="text-danger">{errors.linkedin}</div>}
                </div>

                <div className="col-md-6 col-12 col-sm-12 col-lg-6">
                  <label className="form-label create-resume-label">Location</label>
                  <input type="text" className="form-control create-resume-input-box" name="location" value={formData.location} onChange={handleChange} />
                  {errors.location && <div className="text-danger">{errors.location}</div>}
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
                  <button type="button" className="btn btn-secondary create-resume-btn" onClick={() => addField(section)}>Add More</button>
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
                <button type="button" className="btn btn-secondary" onClick={() => setFormData({ ...formData, skills: [...formData.skills, ""] })}>Add Skill</button>
              </div>

              <button type="submit" className="btn btn-primary">Submit</button>
            </form>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal" style={{ display: 'block', backgroundColor: 'rgba(250, 250, 250, 0)' }}>
          <div className="modal-dialog modal-dialog-centered"> 
            <div className="modal-content modal-content-centered">
              <div className="modal-body text-center p-4">
                <div className="text-success mb-3">
                  <i className="fas fa-check-circle " style={{ fontSize: '2rem' }}></i>
                </div>
                <p>Downloaded</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CreateResume;
