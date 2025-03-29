import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { Navbar, Nav, Container, Button, Card } from "react-bootstrap";

import home from "../assets/home.jpg";
import logo from "../assets/logo.png";
import Resumegenerate from "../assets/Resumegenerate.jpg";
import Resumescore from "../assets/Resumescore.jpg";
import homeconnect from "../assets/homeconnect.jpg";
import { FaLinkedin, FaTwitter, FaFacebook } from "react-icons/fa";

const AboutUsPage = () => {
  return (
    <div className="min-vh-100 d-flex flex-column bg-white text-dark">
      {/* ====== NAVBAR ====== */}
      <Navbar
        bg="light"
        expand="lg"
        sticky="top"
        className="shadow-lg border-bottom border-gray-300"
      >
        <Container>
          <Navbar.Brand href="/" className="d-flex align-items-center">
            <img
              src={logo}
              alt="Hired Logo"
              style={{ height: "40px", marginRight: "10px" }}
            />
            <span
              className="text-primary fw-bold fs-3"
              style={{ fontWeight: 900, fontSize: "28px" }}
            >
              Hired
            </span>
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse
            id="basic-navbar-nav"
            className="justify-content-end"
          >
            <Nav>
              <Nav.Link href="/" className="text-primary mx-2">
                Home
              </Nav.Link>
              <Nav.Link href="/aboutus" className="text-primary mx-2">
                About Us
              </Nav.Link>
              <Nav.Link href="/contact" className="text-primary mx-2">
                Contact Us
              </Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      {/* ====== HERO SECTION ====== */}
      <Container fluid className="py-5" style={{ backgroundColor: "#F8FBFE" }}>
        <Container className="py-5">
          <div className="row align-items-center">
            <div className="col-md-6 order-2 order-md-1 text-center text-md-start">
              <h1 className="display-4 fw-bold mb-4">Your dream job awaits.</h1>
              <p className="lead mb-4">
                At Hired, we empower companies to connect with students and
                universities through engaging and dynamic opportunities.
                Discover how we can help you unlock your potential!
              </p>
              <div className="d-flex justify-content-center justify-content-md-start gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  className="px-4"
                  href="/university"
                >
                  University Signup/login
                </Button>
                <Button
                  variant="primary"
                  size="lg"
                  className="px-4"
                  href="/signup"
                >
                  Student Signup/login
                </Button>
                <Button
                  variant="primary"
                  size="lg"
                  className="px-4"
                  href="/recruiter-login"
                >
                  Recruiter login/signup
                </Button>
              </div>
            </div>
            {/* Right side illustration/image */}
            <div className="col-md-6 order-1 order-md-2 text-center mb-4 mb-md-0">
              <img
                src={home}
                alt="Hero Illustration"
                className="img-fluid"
                style={{ maxHeight: "400px" }}
              />
            </div>
          </div>
        </Container>
      </Container>
      {/* ====== FEATURES SECTION ====== */}
      <Container className="py-5">
        <h2 className="text-center fw-bold mb-5">Key Features of Hired</h2>
        <div className="row">
          <div className="col-md-4 mb-4">
            <Card className="h-100 shadow-sm">
              <Card.Img
                variant="top"
                src={Resumegenerate}
                alt="ATS-Friendly Resume Builder"
                style={{ height: "200px", objectFit: "cover" }}
              />
              <Card.Body>
                <Card.Title className="fw-bold">
                  ATS-Friendly Resume Builder
                </Card.Title>
                <Card.Text>
                  Generate and customize resumes optimized for Applicant
                  Tracking Systems, ensuring you get noticed by top employers.
                </Card.Text>
              </Card.Body>
            </Card>
          </div>
          <div className="col-md-4 mb-4">
            <Card className="h-100 shadow-sm">
              <Card.Img
                variant="top"
                src={homeconnect}
                alt="University & Employer Connect"
                style={{ height: "200px", objectFit: "cover" }}
              />
              <Card.Body>
                <Card.Title className="fw-bold">
                  University & Employer Connect
                </Card.Title>
                <Card.Text>
                  Universities can post job openings seamlessly while students
                  apply and track applications in one convenient portal.
                </Card.Text>
              </Card.Body>
            </Card>
          </div>
          <div className="col-md-4 mb-4">
            <Card className="h-100 shadow-sm">
              <Card.Img
                variant="top"
                src={Resumescore}
                alt="Real-Time Application Tracking"
                style={{ height: "200px", objectFit: "cover" }}
              />
              <Card.Body>
                <Card.Title className="fw-bold">Resume Score</Card.Title>
                <Card.Text>
                  Stay updated on your application progress with real-time
                  notifications and insights for every job you apply to.
                </Card.Text>
              </Card.Body>
            </Card>
          </div>
        </div>
      </Container>
      {/* ====== FOOTER ====== */}
      <footer className="bg-light text-dark py-4 mt-5 border-top">
        <Container className="text-center">
          <p className="mb-0">&copy; 2025 Hired. All rights reserved.</p>
          <div className="d-flex justify-content-center gap-3 mt-2">
            <a href="#" className="text-primary">
              <FaLinkedin size={24} />
            </a>
            <a href="#" className="text-primary">
              <FaTwitter size={24} />
            </a>
            <a href="#" className="text-primary">
              <FaFacebook size={24} />
            </a>
          </div>
        </Container>
      </footer>
    </div>
  );
};

export default AboutUsPage;
