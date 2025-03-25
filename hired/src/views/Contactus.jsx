import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import {
  Navbar,
  Nav,
  Container,
  Form,
  Button,
  Tab,
  Tabs,
} from "react-bootstrap";
import { FaLinkedin, FaTwitter, FaFacebook } from "react-icons/fa";
import logo from "../assets/logo.png";

const ContactUs = () => {
  const [activeTab, setActiveTab] = useState("recruiter");
  const BACK_END_URI = process.env.REACT_APP_BACK_END_API_URL;
  console.log(BACK_END_URI);

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = e.target[0].value;
    const email = e.target[1].value;
    const message = e.target[2].value;
    const formType = activeTab;

    if (!name || !email || !message) {
      alert("All fields are required");
      return;
    }

    const data = { name, email, message, formType };

    fetch(`${BACK_END_URI}/contact/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })
      .then((res) => res.json())
      .then((data) => {
        alert(data.message);
        e.target.reset();
        // Show popup
        alert("Your message has been sent successfully!");
      })
      .catch((err) => {
        console.error(err);
        // Show error popup
        alert(
          "There was an error sending your message. Please try again later."
        );
      });
  };

  // Reusable Contact Form Component
  const ContactForm = ({ type }) => (
    <div className="row justify-content-center mb-5">
      <div className="col-md-8">
        <Form
          className="bg-light p-4 rounded shadow-sm border"
          onSubmit={handleSubmit}
        >
          <h4 className="text-primary mb-4">{type} Contact Form</h4>
          <Form.Group controlId={`${type}-formName`} className="mb-3">
            <Form.Label className="text-primary">Name</Form.Label>
            <Form.Control
              type="text"
              placeholder="Your Name"
              className="border-0 shadow-sm"
            />
          </Form.Group>
          <Form.Group controlId={`${type}-formEmail`} className="mb-3">
            <Form.Label className="text-primary">Email</Form.Label>
            <Form.Control
              type="email"
              placeholder="Your Email"
              className="border-0 shadow-sm"
            />
          </Form.Group>
          <Form.Group controlId={`${type}-formMessage`} className="mb-4">
            <Form.Label className="text-primary">Message</Form.Label>
            <Form.Control
              as="textarea"
              rows={5}
              placeholder="Your Message"
              className="border-0 shadow-sm"
            />
          </Form.Group>
          <div className="text-center">
            <Button
              variant="primary"
              className="px-5 py-2 shadow-sm"
              type="submit"
            >
              Send Message
            </Button>
          </div>
        </Form>
      </div>
    </div>
  );

  return (
    <div className="min-vh-100 bg-white text-dark">
      {/* Navbar */}
      <Navbar
        bg="light"
        expand="lg"
        sticky="top"
        className="shadow-lg border-bottom border-gray-300 justify-content-between"
        style={{ boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.15)" }}
      >
        <Container className="justify-content-between">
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
            <Nav className="ml-auto">
              <Nav.Link
                href="/"
                className="text-primary hover:text-black transition-colors duration-300"
              >
                Home
              </Nav.Link>
              <Nav.Link
                href="aboutus"
                className="text-primary hover:text-black transition-colors duration-300"
              >
                About Us
              </Nav.Link>
              <Nav.Link
                href="university"
                className="text-primary hover:text-black transition-colors duration-300"
              >
                University Signup/Login
              </Nav.Link>
              <Nav.Link
                href="signup"
                className="text-primary hover:text-black transition-colors duration-300"
              >
                Student Signup/Login
              </Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Contact Us Section */}
      <Container className="py-5">
        <h2 className="text-center text-primary mb-4">Contact Us</h2>
        <p className="text-center text-muted mb-5">
          We'd love to hear from you! Choose your category below.
        </p>

        {/* Switch Panel for University and Student Forms */}
        <Tabs
          activeKey={activeTab}
          onSelect={(tab) => setActiveTab(tab)}
          className="mb-4 justify-content-center"
        >
          <Tab eventKey="recruiter" title="For Recruiter">
            <ContactForm type="Recruiter" />
          </Tab>
          <Tab eventKey="student" title="For Student">
            <ContactForm type="Student" />
          </Tab>
        </Tabs>
      </Container>

      {/* Contact Info */}
      <Container className="text-center py-4 border-top">
        <h5 className="text-primary mb-3">Reach Us At</h5>
        <p className="text-muted mb-1">
          <i className="fas fa-phone-alt text-primary me-2"></i>
          +1 (123) 456-7890
        </p>
        <p className="text-muted mb-1">
          <i className="fas fa-envelope text-primary me-2"></i>
          support@hired.com
        </p>
        <p className="text-muted mb-1">
          <i className="fas fa-map-marker-alt text-primary me-2"></i>
          1234 Elm Street, Toronto, ON, Canada
        </p>
      </Container>

      {/* Footer */}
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

export default ContactUs;
