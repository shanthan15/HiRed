import React from "react";
import StudentSidebar from "./components/StudentSidebar";
import Header from "./components/Header";
import ATSResume from "./components/ATSResume";

const ATSResumeChecker = () => {
    return(
        <div>
            <Header />

            <div className="main d-flex container-fluid">
        <div className="sidebarWrapper">
          <StudentSidebar />
        </div>
      </div>

      <ATSResume />
        </div>
    )
}
export default ATSResumeChecker;