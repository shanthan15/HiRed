import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { FaPlus, FaList } from "react-icons/fa";
import { IoLogOut } from "react-icons/io5";
import whiteLogo from "../../../../assets/white_logo.png";

const Sidebar = () => {
  const handleLogout = (navigate) => {
    localStorage.removeItem("authToken"); // Remove token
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
              <NavLink to="/dashboard" className={({ isActive }) => (isActive ? "active" : "")}>
                <FaPlus /> Create Job
              </NavLink>
            </li>
            <li>
              <NavLink to="/job-list" className={({ isActive }) => (isActive ? "active" : "")}>
                <FaList /> Job List
              </NavLink>
            </li>
            <li>
            <NavLink
              to="/company"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              <FaList /> Company Dashboard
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

export default Sidebar;