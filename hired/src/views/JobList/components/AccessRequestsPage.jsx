import React, { useState, useEffect } from "react";
import { FaUser, FaSyncAlt, FaCheck, FaTimes, FaSearch } from "react-icons/fa";
import { MdOutlineDoNotDisturb } from "react-icons/md";
import "../../../styles/AccessRequestsPage.css";
import axios from "axios";

const AccessRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const token = localStorage.getItem("authToken");
  const universityId = localStorage.getItem("universityId");

  // Fetch requests from backend
  useEffect(() => {
    const fetchRequests = async () => {
      if (!universityId) {
        setError("University ID not found in local storage");
        return;
      }

      setLoading(true);
      try {
        // Get all access requests
        const response = await axios.get(
          `${process.env.REACT_APP_BACK_END_API_URL}/api/university/access-requests`, 
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`
            }
          }
        );
        
        console.log("Raw API Response:", response.data);
        
        // Filter requests by university ID
        const filteredData = response.data.filter(request => {
          return request.university && request.university._id === universityId;
        });
        
        console.log("Filtered by universityId:", filteredData);
        
        // Transform the data to ensure we have proper recruiter IDs
        const transformedData = await Promise.all(filteredData.map(async request => {
          let recruiterId, recruiterName = "Unknown";
          
          // Handle different possible data structures for recruiter field
          if (typeof request.recruiter === 'string') {
            recruiterId = request.recruiter;
          } else if (request.recruiter && request.recruiter._id) {
            // If it's already populated as an object
            recruiterId = request.recruiter._id;
            recruiterName = request.recruiter.name || "Unknown";
          } else {
            console.warn("Invalid recruiter data format:", request.recruiter);
            recruiterId = "invalid";
          }
          
          // Only fetch recruiter info if we don't already have the name and have a valid ID
          if (recruiterName === "Unknown" && recruiterId && recruiterId !== "invalid") {
            try {
              const recruiterResponse = await axios.get(
                `${process.env.REACT_APP_BACK_END_API_URL}/api/university/recruiterinfo/${recruiterId}`,
                {
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                  }
                }
              );
              
              console.log(`Recruiter data for ${recruiterId}:`, recruiterResponse.data);
              
              // Extract name from response
              if (recruiterResponse.data.recruiter && recruiterResponse.data.recruiter.name) {
                recruiterName = recruiterResponse.data.recruiter.name;
              } else if (recruiterResponse.data.name) {
                recruiterName = recruiterResponse.data.name;
              }
            } catch (error) {
              console.error(`Error fetching recruiter data for ID ${recruiterId}:`, error);
            }
          }
          
          return {
            id: request._id,
            recruiterId: recruiterId,
            recruiterName: recruiterName,
            status: request.status === 1 ? "approved" : "pending",
          };
        }));
        
        setRequests(transformedData);
      } catch (error) {
        console.error("Error fetching requests:", error);
        setError("Failed to fetch requests");
      } finally {
        setLoading(false);
      }
    };
    
    fetchRequests();
  }, [token, universityId]);

  // Handler functions remain the same
  // ...
  
  // Handle approve action
  const handleApprove = async (id) => {
    try {
      setLoading(true);
      await axios.put(
        `${process.env.REACT_APP_BACK_END_API_URL}/api/university/access-requests/${id}/approve`,
        {},
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          }
        }
      );
      
      // Update the local state
      setRequests(prevRequests =>
        prevRequests.map(request =>
          request.id === id ? { 
            ...request, 
            status: "approved"
          } : request
        )
      );
    } catch (error) {
      console.error("Approval failed:", error);
      setError("Failed to approve request");
    } finally {
      setLoading(false);
    }
  };

  // Handle revoke action
  const handleRevoke = async (id) => {
    try {
      setLoading(true);
      await axios.put(
        `${process.env.REACT_APP_BACK_END_API_URL}/api/university/access-requests/${id}/revoke`,
        {},
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          }
        }
      );
      
      // Update the local state
      setRequests(prevRequests =>
        prevRequests.map(request =>
          request.id === id ? { 
            ...request, 
            status: "pending"
          } : request
        )
      );
    } catch (error) {
      console.error("Revoke failed:", error);
      setError("Failed to revoke approval");
    } finally {
      setLoading(false);
    }
  };

  // Handle reject action
  const handleReject = async (id) => {
    try {
      setLoading(true);
      await axios.delete(
        `${process.env.REACT_APP_BACK_END_API_URL}/api/university/access-requests/${id}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          }
        }
      );
      
      // Remove the request from the UI
      setRequests(prevRequests =>
        prevRequests.filter(request => request.id !== id)
      );
    } catch (error) {
      console.error("Rejection failed:", error);
      setError("Failed to reject request");
    } finally {
      setLoading(false);
    }
  };

  // Filter requests based on search term with null checks
  const filteredRequests = requests.filter(request => {
    const recruiterNameLower = request.recruiterName?.toLowerCase() || "";
    const searchTermLower = searchTerm.toLowerCase();
    
    return recruiterNameLower.includes(searchTermLower);
  });

  return (
    <div className="access-requests-page">
      <div className="header-section">
        <h1>Access Requests</h1>
        <p>Manage recruiter access requests for your university</p>
      </div>

      <div className="search-section">
        <div className="search-input-container">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by recruiter name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="loading-overlay">
          <FaSyncAlt className="loading-icon" />
          <p>Loading requests...</p>
        </div>
      ) : (
        <div className="requests-container">
          {filteredRequests.length === 0 ? (
            <div className="no-requests">
              <p>No requests found for your university</p>
            </div>
          ) : (
            <table className="requests-table">
              <thead>
                <tr>
                  <th>Recruiter</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((request) => (
                  <tr key={request.id}>
                    <td>
                      <FaUser className="user-icon" />
                      {request.recruiterName}
                    </td>
                    <td>
                      <span className={`status-badge ${request.status}`}>
                        {request.status === "pending" ? "Pending" : "Approved"}
                      </span>
                    </td>
                    <td className="action-buttons">
                      {request.status === "pending" ? (
                        <>
                          <button
                            className="approve-btn"
                            onClick={() => handleApprove(request.id)}
                            disabled={loading}
                          >
                            <FaCheck /> Approve
                          </button>
                          <button
                            className="reject-btn"
                            onClick={() => handleReject(request.id)}
                            disabled={loading}
                          >
                            <FaTimes /> Reject
                          </button>
                        </>
                      ) : (
                        <button
                          className="revoke-btn"
                          onClick={() => handleRevoke(request.id)}
                          disabled={loading}
                        >
                          <MdOutlineDoNotDisturb /> Revoke
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default AccessRequestsPage;