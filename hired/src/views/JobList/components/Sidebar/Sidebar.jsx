import React from "react";
import { NavLink } from "react-router-dom";
import { FaPlus, FaList } from "react-icons/fa";
import { IoLogOut } from "react-icons/io5";


// In Sidebar.js
const Sidebar = () => {
  return (
    <div className="sidebar">
      <h2>Dashboard</h2>
      <nav>
        <ul>
          <li>
            <NavLink
              to="/dashboard"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              <FaPlus /> Create Job
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/job-list"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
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
              <NavLink to="/job-list" className={({ isActive }) => (isActive ? "active" : "")}>
                <IoLogOut /> LogOut
              </NavLink>
            </li>

        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;
