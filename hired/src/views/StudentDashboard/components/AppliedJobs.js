import React from "react";
import StudentSidebar from "./StudentSidebar";
import Header from "./Header";
import AppliedJobListing from "./AppliedJobListing";

const AppliedJobs = () => {
  return (
    <div>
      <Header />

      <div className="main d-flex container-fluid">
        <div className="sidebarWrapper">
          <StudentSidebar />
        </div>
      </div>

      <AppliedJobListing />
    </div>
  );
};

export default AppliedJobs;
