import React from "react";
import { Outlet } from "react-router-dom";
import RecruiterSidebar from "./components/RecruiterSidebar";

const RecruiterDashboard = () => {
  return (
    <div className="app-container">
      <RecruiterSidebar />
      <main className="dashboard-content">
        <Outlet />
      </main>
    </div>
  );
};

export default RecruiterDashboard;