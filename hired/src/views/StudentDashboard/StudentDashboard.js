import React from "react";
import StudentSidebar from "./components/StudentSidebar";
import Header from "./components/Header";
import JobListing from "./components/JobLIsting";

const StudentDashboard = () => {
    return(
        <div>
            <Header />
            
            <div className="main d-flex container-fluid">
           
                    
                    <div className="sidebarWrapper">
                        <StudentSidebar />
                    </div>
                    </div>
                    
                        <JobListing />
                    </div>
           
                
           
    
    )
}

export default StudentDashboard;