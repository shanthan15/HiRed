import React, { useState } from "react";
import { FaUniversity, FaSyncAlt, FaTimes } from "react-icons/fa";
import { MdSend } from "react-icons/md";

const UniversityAccess = () => {
  const [universities, setUniversities] = useState([
    {
      id: 1,
      name: "Stanford University",
      location: "Stanford, CA",
      students: 16520,
      accessStatus: null, // null = no request sent, "pending" = request pending, "approved" = access granted
    },
    {
      id: 2,
      name: "Massachusetts Institute of Technology",
      location: "Cambridge, MA",
      students: 11376,
      accessStatus: null,
    },
    {
      id: 3,
      name: "University of California, Berkeley",
      location: "Berkeley, CA",
      students: 42327,
      accessStatus: "pending",
    },
    {
      id: 4,
      name: "Carnegie Mellon University",
      location: "Pittsburgh, PA",
      students: 14799,
      accessStatus: "approved",
    },
    {
      id: 5,
      name: "Georgia Institute of Technology",
      location: "Atlanta, GA",
      students: 36127,
      accessStatus: null,
    },
  ]);

  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const handleRequestAccess = (universityId) => {
    setLoading(true);
    
    // Simulating API call delay
    setTimeout(() => {
      setUniversities(
        universities.map((univ) =>
          univ.id === universityId ? { ...univ, accessStatus: "pending" } : univ
        )
      );
      setLoading(false);
    }, 800);
  };

  const handleRevokeRequest = (universityId) => {
    setLoading(true);
    
    // Simulating API call delay
    setTimeout(() => {
      setUniversities(
        universities.map((univ) =>
          univ.id === universityId ? { ...univ, accessStatus: null } : univ
        )
      );
      setLoading(false);
    }, 800);
  };

  const filteredUniversities = universities.filter((univ) =>
    univ.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="dashboard-header">
        <h1>University Access Management</h1>
        <p>Request access to university talent pools for your recruitment needs</p>
      </div>

      <div className="search-filter-container">
        <div className="search-container">
          <input
            type="text"
            placeholder="Search universities..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {loading && (
        <div className="loading-overlay">
          <FaSyncAlt className="loading-icon" />
        </div>
      )}

      <div className="university-list">
        <div className="university-list-header">
          <div className="university-name">University</div>
          <div className="university-location">Location</div>
          <div className="university-students">Students</div>
          <div className="university-actions">Access</div>
        </div>
        
        {filteredUniversities.length === 0 ? (
          <div className="no-universities">No universities found matching your search criteria.</div>
        ) : (
          filteredUniversities.map((university) => (
            <div className="university-item" key={university.id}>
              <div className="university-name">
                <FaUniversity className="university-icon" />
                <span>{university.name}</span>
              </div>
              <div className="university-location">{university.location}</div>
              <div className="university-students">{university.students.toLocaleString()}</div>
              <div className="university-actions">
                {university.accessStatus === null && (
                  <button
                    className="request-access-btn"
                    onClick={() => handleRequestAccess(university.id)}
                    disabled={loading}
                  >
                    <MdSend /> Request Access
                  </button>
                )}
                {university.accessStatus === "pending" && (
                  <>
                    <span className="status-badge pending">Pending</span>
                    <button
                      className="revoke-request-btn"
                      onClick={() => handleRevokeRequest(university.id)}
                      disabled={loading}
                    >
                      <FaTimes /> Revoke
                    </button>
                  </>
                )}
                {university.accessStatus === "approved" && (
                  <span className="status-badge approved">Approved</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default UniversityAccess;