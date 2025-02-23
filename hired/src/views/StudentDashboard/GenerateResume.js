import React from "react";
import StudentSidebar from "./components/StudentSidebar";
import Header from "./components/Header";
import CreateResume from "./components/CreateResume";

const GenerateResume = () => {
    return(
        <div>
            <Header />

            <div className="main d-flex container-fluid">
        <div className="sidebarWrapper">
          <StudentSidebar />
        </div>
      </div>

      <CreateResume />
        </div>
    )
}
export default GenerateResume;