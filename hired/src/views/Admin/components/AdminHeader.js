import React from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../../../assets/white_logo.png";
import Button from '@mui/material/Button';
import { MdMenuOpen } from "react-icons/md";
import { MdOutlineMenu } from "react-icons/md";
import { IoMdNotifications } from "react-icons/io";
import { IoLogOutOutline } from "react-icons/io5";

const AdminHeader = () => {
    const navigate = useNavigate();
        const handleLogout = () => {
            localStorage.removeItem("adminToken"); // Remove token
            navigate("/admin-login"); // Redirect to home or login page
          };
    return(
        <>
            <header className="d-flex align-items-center" style={{backgroundColor: "#36B6FF"}}>
                <div className="container-fluid">
                    <div className="row d-flex align-items-center w-100">
                     
                        <div className="col-sm-2 part1">
                            <Link to={'/admin'} className="d-flex align-items-center logo">
                                <img src={logo} />
                                <span className="ms-2" style={{
                                    color: "white"
                                }}>
                                    HIRED
                                </span>
                            </Link>
                        </div>

                        <div className="col-sm-3 d-flex align-items-center part2 pl-4 ">
                            <Button className="roundedCircle me-3">
                                <MdMenuOpen />
                            </Button>

               
                        </div>

                        <div className="col-sm-7 d-flex align-items-center justify-content-end part3 pl-4 ">
                        {/* <Button className="roundedCircle me-3">
                                <IoMdNotifications />
                            </Button> */}
                            <Button className="roundedCircle me-3" onClick={handleLogout}>
                                <IoLogOutOutline />
                            </Button>

                        </div>
                    </div>
                </div>
            </header>
        </>
    );
}

export default AdminHeader;