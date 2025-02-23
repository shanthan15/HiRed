import React from "react";
import StudentSidebar from "./components/StudentSidebar";
import Header from "./components/Header";
import LinkedMiddle from "./components/LinkedMiddle";

const LinkedInput = () => {
    return(
        <div>
            <Header />

            <div className="main d-flex container-fluid">
        <div className="sidebarWrapper">
          <StudentSidebar />
        </div>
      </div>

        <LinkedMiddle />
    
        </div>
    )
}
export default LinkedInput;