import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { FaPlus, FaList, FaUniversity, FaHome } from "react-icons/fa";
import { IoLogOut } from "react-icons/io5";
import whiteLogo from "../../../assets/white_logo.png"; // Adjust the path as needed

const RecruiterSidebar = () => {
  const handleLogout = (navigate) => {
    localStorage.removeItem("recruiterAuthToken"); // Remove token
    navigate("/"); // Redirect to home or login page
  };

  const navigate = useNavigate();

  return (
    <div className="sidebar">
      <div className="logo-container">
        <div className="logo-text-wrapper">
          <img src={whiteLogo} alt="Dashboard Logo" className="dashboard-logo" />
          <span className="logo-text">Hired</span>
        </div>
      </div>
      <nav>
        <ul>
          <li>
            <NavLink to="/recruiter" end className={({ isActive }) => (isActive ? "active" : "")}>
              <FaHome /> Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink to="/recruiter/university-access" className={({ isActive }) => (isActive ? "active" : "")}>
              <FaUniversity /> University Access
            </NavLink>
          </li>
          <li>
            <NavLink to="/recruiter/jobs" className={({ isActive }) => (isActive ? "active" : "")}>
              <FaList /> Job Listings
            </NavLink>
          </li>
          <li>
            <NavLink to="/" className={({ isActive }) => (isActive ? "active" : "")} onClick={() => handleLogout(navigate)}>
                <IoLogOut /> LogOut
            </NavLink>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default RecruiterSidebar;