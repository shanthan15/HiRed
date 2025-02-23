import React from "react";
import StudentSidebar from "./components/StudentSidebar";
import Header from "./components/Header";
import Profile from "./components/Profile";

const ProfilePage = () => {
    return(
        <div>
            <Header />

            <div className="main d-flex container-fluid">
        <div className="sidebarWrapper">
          <StudentSidebar />
        </div>
      </div>

      <Profile />
        </div>
    )
}
export default ProfilePage;