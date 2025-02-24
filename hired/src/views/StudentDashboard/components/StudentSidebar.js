import React, {useEffect} from "react";
import { Link, useLocation } from "react-router-dom";
import Button from "@mui/material/Button";
import { MdDashboard } from "react-icons/md";
import { FaAngleRight } from "react-icons/fa6";
import { IoDocumentAttachSharp } from "react-icons/io5";
import { FaUserAlt } from "react-icons/fa";
import { MdCreditScore } from "react-icons/md";


const StudentSidebar = () => {
    const location = useLocation(); // Get current route

    // Update page title based on the current route
    useEffect(() => {
        switch (location.pathname) {
            case "/student-dashboard":
                document.title = "Student Dashboard";
                break;
            case "/":
                document.title = "Resume Creation";
                break;
            case "/applied-jobs":
                document.title = "Applied Jobs";
                break;
            case "/ats-score":
                document.title = "ATS Score";
                break;
            case "/profile":
                document.title = "Student Profile";
                break;
            case "/create-resume":
                document.title = "Create Resume";
                break;
            default:
                document.title = "Student Portal";
        }
    }, [location.pathname]);
    
    const getButtonStyle = (path) => ({
        background: location.pathname === path ? "#f0f5ff" : "transparent", // Active background color
        color: location.pathname === path ? "#000" : "#555", // Change text color if needed
    });
    return(
        <>
            <div className="student-sidebar">
                <ul>
                    <li>
                        <Link to="/student-dashboard">
                        <Button className="w-100" style={getButtonStyle("/student-dashboard")}> 
                            <span className="icon"><MdDashboard /></span>Dashboard
                            {/* <span className="arrow"> <FaAngleRight /></span> */}
                            
                        </Button>
                        </Link>
                    </li>

                    <li>
                    <Link to="/create-resume">
                        <Button className="w-100" style={getButtonStyle("/create-resume")}> 
                            <span className="icon"><IoDocumentAttachSharp /></span>Resume Creation
                            {/* <span className="arrow"> <FaAngleRight /></span> */}
                            
                        </Button>
                        </Link>
                    </li>

                    <li>
                    <Link to="/applied-jobs">
                        <Button className="w-100" style={getButtonStyle("/applied-jobs")}> 
                            <span className="icon"><MdDashboard /></span>Applied Jobs
                            {/* <span className="arrow"> <FaAngleRight /></span> */}
                            
                        </Button>
                        </Link>
                    </li>

                    <li>
                    <Link to="/ats-score">
                        <Button className="w-100" style={getButtonStyle("/ats-score")}> 
                            <span className="icon"><MdCreditScore /></span>ATS Score
                            {/* <span className="arrow"> <FaAngleRight /></span> */}
                            
                        </Button>
                        </Link>
                    </li>

                    <li>
                    <Link to="/profile">
                        <Button className="w-100" style={getButtonStyle("/profile")}> 
                            <span className="icon"><FaUserAlt /></span>Profile
                            {/* <span className="arrow"> <FaAngleRight /></span> */}
                            
                        </Button>
                        </Link>
                    </li>
                </ul>
            </div>
        </>
    )
}

export default StudentSidebar;