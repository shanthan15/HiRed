import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { Navbar, Nav, Container, Row, Col, Button } from "react-bootstrap";
import { FaLinkedin, FaTwitter, FaFacebook } from "react-icons/fa";
import logo from "../assets/logo.png";

// Replace with your actual background image
import background from "../assets/background.jpg";

const AboutUsPage = () => {
  return (
    <div
      className="bg-white text-dark d-flex flex-column"
      style={{ minHeight: "100vh" }}
    >
      {/* ====== NAVBAR ====== */}
      <Navbar
        bg="light"
        expand="lg"
        sticky="top"
        className="shadow-sm border-bottom border-gray-300"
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
              <Nav.Link href="/about" className="text-primary mx-2">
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
      <div
        className="position-relative"
        style={{
          background: `url(${background}) center center / cover no-repeat`,
          height: "70vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Semi-transparent overlay for better text visibility */}
        <div
          className="w-100 h-100"
          style={{
            backgroundColor: "rgba(0, 0, 0, 0.4)",
            position: "absolute",
            top: 0,
            left: 0,
            zIndex: 1,
          }}
        ></div>

        <Container
          className="text-white text-center"
          style={{ zIndex: 2, maxWidth: "800px" }}
        >
          <h1 className="display-4 fw-bold">Empowering Tomorrow’s Workforce</h1>
          <p className="lead mt-3">
            We connect universities, students, and top employers on a single
            platform, making job hunting more efficient, transparent, and
            rewarding.
          </p>
        </Container>
      </div>

      {/* ====== ABOUT SECTION (TEXT ONLY) ====== */}
      <Container className="py-5 flex-grow-1">
        <Row className="justify-content-center">
          <Col md={10} lg={8}>
            {/* Card-like container for a more refined look */}
            <div className="p-4 rounded shadow bg-white">
              <h2 className="fw-bold mb-4 text-center">Who We Are</h2>
              <p className="text-secondary mb-3">
                Hired is a comprehensive platform dedicated to bridging the gap
                between higher education institutions and the job market. We
                empower students and recent graduates by offering a centralized
                hub to discover, apply for, and track job openings—complete with
                an integrated resume generator and ATS score checker to optimize
                their applications.
              </p>
              <p className="text-secondary mb-3">
                Universities leverage our portal to post openings and connect
                with top employers, while employers gain direct access to a
                diverse pool of qualified candidates. Our focus is on making the
                hiring process more transparent, efficient, and student-centric.
              </p>
              <p className="text-secondary mb-0">
                Join us in shaping the future of recruitment—one opportunity at
                a time.
              </p>
            </div>
          </Col>
        </Row>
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
