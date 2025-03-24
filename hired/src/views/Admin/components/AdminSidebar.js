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
            case "/admin":
                document.title = "Admin Dashboard";
                break;
            case "/registered-employers":
                document.title = "Registered Employers";
                break;
            case "/registered-students":
                document.title = "Registered Students";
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
            <div className="student-sidebar" style={{backgroundColor: "#36B6FF"}}>
                <ul>
                    <li>
                        <Link to="/admin">
                        <Button className="w-100" style={getButtonStyle("/admin")} > 
                            <span className="icon"><MdDashboard /></span>Registered Universities
                            
                        </Button>
                        </Link>
                    </li>

                    <li>
                    <Link to="/registered-employers">
                        <Button className="w-100" style={getButtonStyle("/registered-employers")}> 
                            <span className="icon"><IoDocumentAttachSharp /></span>Registered Employers
                        </Button>
                        </Link>
                    </li>

                    <li>
                    <Link to="/registered-students">
                        <Button className="w-100" style={getButtonStyle("/registered-students")}> 
                            <span className="icon"><MdDashboard /></span>Registered Students 
                        
                        </Button>
                        </Link>
                    </li>

                    <li>
                    
                    </li>

                    <li>
                    </li>
                </ul>
            </div>
        </>
    )
}

export default StudentSidebar;