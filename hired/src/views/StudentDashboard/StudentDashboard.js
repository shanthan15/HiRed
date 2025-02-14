import React from "react";
import StudentSidebar from "./components/StudentSidebar";
import Header from "./components/Header";

const StudentDashboard = () => {
    return(
        <div>
            <Header />
            
            <div className="main d-flex">
                <div className="sidebarWrapper">
                    <StudentSidebar />
                </div>
            </div>
           
        </div>
    )
}

export default StudentDashboard;