import React, { useState, useEffect } from "react";
import { FaUniversity, FaSyncAlt, FaTimes } from "react-icons/fa";
import { MdSend } from "react-icons/md";
import axios from "axios";
import "../../../styles/UniversityAccess.css"; // Import our new CSS

const UniversityAccess = () => {
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const token = localStorage.getItem("recruiterToken");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [uniRes, reqRes] = await Promise.all([
          axios.get(`${process.env.REACT_APP_BACK_END_API_URL}/universities`, {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }),
          axios.get(`${process.env.REACT_APP_BACK_END_API_URL}/api/access-requests`, {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

        // Merge university data with any matching access requests
        const universitiesWithStatus = uniRes.data.map((univ) => {
          const uniId = univ._id || univ.id;
          const matchingRequest = reqRes.data.find(
            (r) =>
              r.university &&
              (String(r.university._id) === String(uniId) ||
                String(r.university) === String(uniId))
          );
          return {
            ...univ,
            location: "NA",
            students: "NA",
            accessStatus: matchingRequest ? matchingRequest.status : null,
            requestId: matchingRequest ? matchingRequest._id : null,
          };
        });

        setUniversities(universitiesWithStatus);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const handleRequestAccess = async (universityId) => {
    try {
      setLoading(true);
      const response = await axios.post(
        `${process.env.REACT_APP_BACK_END_API_URL}/api/access-requests`,
        { universityId },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      // Update the specific university's status and new request id
      setUniversities((prev) =>
        prev.map((univ) =>
          (univ._id || univ.id) === universityId
            ? {
                ...univ,
                accessStatus: response.data.status,
                requestId: response.data._id,
              }
            : univ
        )
      );
    } catch (error) {
      console.error("Request failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeRequest = async (requestId, universityId) => {
    try {
      setLoading(true);
      await axios.delete(
        `${process.env.REACT_APP_BACK_END_API_URL}/api/access-requests/${requestId}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Remove the request from that university
      setUniversities((prev) =>
        prev.map((univ) =>
          (univ._id || univ.id) === universityId
            ? { ...univ, accessStatus: null, requestId: null }
            : univ
        )
      );
    } catch (error) {
      console.error("Revoke failed:", error);
    } finally {
      setLoading(false);
    }
  };

  // Filter universities by name
  const filteredUniversities = universities.filter((univ) =>
    univ.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="university-access-page">
      {/* Page Header */}
      <div className="header-section">
        <h1>University Access Management</h1>
        <p>Request access to university talent pools for your recruitment needs</p>
      </div>

      {/* Search Bar */}
      <div className="search-section">
        <input
          type="text"
          placeholder="Search universities..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Loading Overlay */}
      {loading ? (
        <div className="loading-overlay">
          <FaSyncAlt className="loading-icon" />
          <p>Loading universities...</p>
        </div>
      ) : (
        <table className="uni-table">
          <thead>
            <tr>
              <th>University</th>
              <th>Location</th>
              <th>Students</th>
              <th>Access</th>
            </tr>
          </thead>
          <tbody>
            {/* No Results */}
            {filteredUniversities.length === 0 ? (
              <tr>
                <td colSpan="4" className="no-universities">
                  {universities.length === 0
                    ? "No universities available"
                    : "No matches found"}
                </td>
              </tr>
            ) : (
              /* Render each university row */
              filteredUniversities.map((university) => {
                const uniId = university._id || university.id;
                return (
                  <tr key={uniId}>
                    <td>
                      <FaUniversity className="uni-icon" />
                      {university.name}
                    </td>
                    <td>{university.location}</td>
                    <td>{university.students}</td>
                    <td>
                      {university.accessStatus !== null ? (
                        university.accessStatus === 0 ? (
                          <>
                            <span className="status-badge pending">Pending</span>
                            <button
                              className="revoke-request-btn"
                              onClick={() =>
                                handleRevokeRequest(university.requestId, uniId)
                              }
                              disabled={loading}
                            >
                              <FaTimes /> Revoke
                            </button>
                          </>
                        ) : (
                          <span className="status-badge approved">Approved</span>
                        )
                      ) : (
                        <button
                          className="request-access-btn"
                          onClick={() => handleRequestAccess(uniId)}
                          disabled={loading}
                        >
                          <MdSend /> Request Access
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default UniversityAccess;
