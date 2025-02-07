import React from "react";
import { NavLink } from "react-router-dom";
import { FaPlus, FaList } from "react-icons/fa";

// In Sidebar.js
const Sidebar = () => {
    return (
      <div className="sidebar">
        <h2>Job Dashboard</h2>
        <nav>
          <ul>
            <li>
              <NavLink to="/dashboard" className={({ isActive }) => (isActive ? "active" : "")}>
                <FaPlus /> Create Job
              </NavLink>
            </li>
            <li>
              <NavLink to="/dashboard/job-list" className={({ isActive }) => (isActive ? "active" : "")}>
                <FaList /> Job List
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
    );
  };

export default Sidebar;