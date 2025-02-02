import React, { useState } from "react";
import { FaSave } from "react-icons/fa";

const CreateJob = ({ setJobs }) => {
  const [jobData, setJobData] = useState({
    title: "",
    company: "",
    skills: "",
    description: "",
    location: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setJobData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setJobs((prevJobs) => [...prevJobs, { id: Date.now(), ...jobData }]);
    setJobData({
      title: "",
      company: "",
      skills: "",
      description: "",
      location: ""
    });
  };

  return (
    <div className="page">
      <h2>Create Job</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Job Title:</label>
          <input
            type="text"
            name="title"
            className="form-control"
            value={jobData.title}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Company:</label>
          <input
            type="text"
            name="company"
            className="form-control"
            value={jobData.company}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Required Skills:</label>
          <input
            type="text"
            name="skills"
            className="form-control"
            value={jobData.skills}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Job Description:</label>
          <textarea
            name="description"
            className="form-control"
            value={jobData.description}
            onChange={handleChange}
            rows="4"
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Location:</label>
          <input
            type="text"
            name="location"
            className="form-control"
            value={jobData.location}
            onChange={handleChange}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary">
          <FaSave /> Create
        </button>
      </form>
    </div>
  );
};

export default CreateJob;