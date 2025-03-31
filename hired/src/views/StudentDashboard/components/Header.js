import React from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../../../assets/logo.png";
import Button from '@mui/material/Button';
import { MdMenuOpen } from "react-icons/md";
import { MdOutlineMenu } from "react-icons/md";
import SearchBox from "./SearchBox";
import { IoMdNotifications } from "react-icons/io";
import { IoLogOutOutline } from "react-icons/io5";

const Header = () => {
    const navigate = useNavigate();
    const handleLogout = () => {
        localStorage.removeItem("studentAuthToken"); // Remove token
        navigate("/login"); // Redirect to home or login page
      };
    return(
        <>
            <header className="d-flex align-items-center">
                <div className="container-fluid">
                    <div className="row d-flex align-items-center w-100">
                        {/* logo wrapper */}
                        <div className="col-sm-2 part1">
                            <Link to={'/student-dashboard'} className="d-flex align-items-center logo">
                                <img src={logo} />
                                <span className="ms-2">
                                    HIRED
                                </span>
                            </Link>
                        </div>

                        <div className="col-sm-3 d-flex align-items-center part2 pl-4 ">
                            <Button className="roundedCircle me-3">
                                <MdMenuOpen />
                            </Button>

                            <SearchBox />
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

export default Header;