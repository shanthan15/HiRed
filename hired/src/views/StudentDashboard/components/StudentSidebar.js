import React from "react";
import { Link } from "react-router-dom";
import Button from "@mui/material/Button";
import { MdDashboard } from "react-icons/md";
import { FaAngleRight } from "react-icons/fa6";
import { IoDocumentAttachSharp } from "react-icons/io5";
import { FaUserAlt } from "react-icons/fa";
import { MdCreditScore } from "react-icons/md";


const StudentSidebar = () => {
    return(
        <>
            <div className="student-sidebar">
                <ul>
                    <li>
                        <Link to="/student-dashboard">
                        <Button className="w-100 active" style={{
                            background: "#f0f5ff"
                        }}> 
                            <span className="icon"><MdDashboard /></span>Dashboard
                            {/* <span className="arrow"> <FaAngleRight /></span> */}
                            
                        </Button>
                        </Link>
                    </li>

                    <li>
                    <Link to="/">
                        <Button className="w-100"> 
                            <span className="icon"><IoDocumentAttachSharp /></span>Resume Creation
                            {/* <span className="arrow"> <FaAngleRight /></span> */}
                            
                        </Button>
                        </Link>
                    </li>

                    <li>
                    <Link to="/applied-jobs">
                        <Button className="w-100"> 
                            <span className="icon"><MdDashboard /></span>Applied Jobs
                            {/* <span className="arrow"> <FaAngleRight /></span> */}
                            
                        </Button>
                        </Link>
                    </li>

                    <li>
                    <Link to="/">
                        <Button className="w-100"> 
                            <span className="icon"><MdCreditScore /></span>ATS Score
                            {/* <span className="arrow"> <FaAngleRight /></span> */}
                            
                        </Button>
                        </Link>
                    </li>

                    <li>
                    <Link to="/">
                        <Button className="w-100"> 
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