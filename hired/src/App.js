import React, { useState, useEffect } from "react";
import { ResumeProvider } from "./contexts/resumeContext";
import {
  Routes,
  Route,
  BrowserRouter,
  useLocation,
  Navigate,
} from "react-router-dom";
import Sidebar from "./views/JobList/components/Sidebar/Sidebar";
import CreateJob from "./views/CreateJob/CreateJob";
import JobList from "./views/JobList/JobList";
import Univloginsignup from "./views/Univloginsignup";
import Resetpassword from "./views/Resetpassword";
import Admin from "./views/Admin/AdminDashboard";
import RegisteredStudents from "./views/Admin/RegisteredStudents";
import RegisteredEmployers from "./views/Admin/RegisteredEmployers";
import AdminLogin from "./views/Admin/AdminLogin";
import P404 from "./views/p404";


import Student_Signup from "./views/Student_Signup";
import Student_Login from "./views/Student_Login";
import Student_ForgetPassword from "./views/Student_ForgetPassword";
import Student_ResetPassword from "./views/Student_ResetPassword";
import CompanyDashboard from "./views/CompanyDashboard";
import StudentDashboard from "./views/StudentDashboard/StudentDashboard";
import GenerateResume from "./views/StudentDashboard/GenerateResume";
import LinkedInput from "./views/StudentDashboard/LinkedInput";
import Profile from "./views/StudentDashboard/ProfilePage";
import ATSResume from "./views/StudentDashboard/ATSResumeChecker";
import ApplyJob from "./views/StudentDashboard/components/ApplyJob";
import AppliedJobs from "./views/StudentDashboard/components/AppliedJobs";
import ResumeUpload from "./views/StudentDashboard/components/ApplyJob"

// Import Recruiter components
import RecruiterDashboard from "./views/RecruiterDahboard/RecruiterDashboard";
import RecruiterHome from "./views/RecruiterDahboard/components/RecruiterHome";
import UniversityAccess from "./views/RecruiterDahboard/components/UniversityAccess";
import RecruiterJobList from "./views/RecruiterDahboard/components/RecruiterJobList";
import RecruiterJobDetailPage from "./views/RecruiterDahboard/RecruiterJobDetails";

import RecruiterLogin from './views/RecruiterLogin';
import RecruiterSignup from './views/RecruiterSignup';

import AccessRequests from "./views/JobList/components/AccessRequestsPage"; // Ensure correct path
import "./styles/RecruiterJobDetails.css"
import "./styles/style.css";
import "./styles/Dashboard.css";
import "./styles/StudentDashboard.css";


import AboutUsPage from "./views/Aboutus";
import ContactUsPage from "./views/Contactus";
import Homepage from "./views/Homepage";

const App = () => {
  // Protected Route Component
  const ProtectedRoute = ({ children }) => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlToken = urlParams.get("token");
  
    // Get the token from the URL query parameters
    if (urlToken) {
      localStorage.setItem("authToken", urlToken);
      // Remove the token from the URL (to clean up the URL)
      urlParams.delete("token"); // Delete the 'token' parameter
      window.history.replaceState(
        {},
        document.title,
        window.location.pathname + urlParams.toString()
      );
    }
    const token = localStorage.getItem("authToken");
    if (!token) {
      // Redirect to login if no token is found
      return <Navigate to="/" />;
    }
    return children;
  };
  const StudentProtectedRoute = ({ children }) => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlToken = urlParams.get("token");
    
    // Get the token from the URL query parameters
    if (urlToken) {
      localStorage.setItem("authToken", urlToken);
      // Remove the token from the URL (to clean up the URL)
      urlParams.delete("token"); // Delete the 'token' parameter
      window.history.replaceState(
        {},
        document.title,
        window.location.pathname + urlParams.toString()
      );
    }
    const token = localStorage.getItem("studentAuthToken");
    if (!token) {
      // Redirect to login if no token is found
      return <Navigate to="/login" />;
    }
    return children;
  };

  const AdminProtectedRoute = ({ children}) => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      // Redirect to login if no token is found
      return <Navigate to="/admin-login" />;
    }
    return children;
  };

  const [jobs, setJobs] = useState([
    {
      id: 1,
      title: "Software Engineer",
      company: "Google",
      skills: "React, Node.js, TypeScript",
      description: "We are looking for a software engineer to join our team...",
      location: "Mountain View, CA",
      salary: "120,000 - 180,000",
    },
    {
      id: 2,
      title: "Product Manager",
      company: "Apple",
      skills: "Product Strategy, Agile, User Research",
      description: "Experienced product manager needed for our team...",
      location: "Cupertino, CA",
      salary: "120,000 - 180,000",
    },
    {
      id: 3,
      title: "Data Scientist",
      company: "Microsoft",
      skills: "Python, Machine Learning, SQL",
      description: "Join our data science team to work on exciting projects...",
      location: "Redmond, WA",
      salary: "120,000 - 180,000",
    },
  ]);
  // Layout component for dashboard pages
  const DashboardLayout = ({ children }) => (
    <div className="app-container">
      <Sidebar />
      <main className="dashboard-content">{children}</main>
    </div>
  );
  const AppContent = () => {
    const location = useLocation(); // Now inside BrowserRouter context
    useEffect(() => {
      switch (location.pathname) {
        case "/":
          document.title = "University Signup/Login";
          break;
        case "/resetpassword":
          document.title = "University Reset Password";
          break;
        case "/dashboard":
          document.title = "Admin Dashboard";
          break;
        case "/job-list":
          document.title = "Job Lists";
          break;
        case "/signup":
          document.title = "Student Signup";
          break;
        case "/login":
          document.title = "Student Login";
          break;
        case "/forget-password":
          document.title = "Student Forget Password";
          break;
        case "/reset-password":
          document.title = "Student Reset Password";
          break;
        case "/recruiter":
        case "/recruiter/university-access":
        case "/recruiter/jobs":
          document.title = "Recruiter Dashboard";
          break;
        default:
          document.title = "Student Portal";
      }
    }, [location.pathname]);
  };

  return (
    <BrowserRouter>
      <AppContent />
      <Routes>
        {/* Auth Routes - these should have the login page styling */}
        <Route path="/" element={<Homepage />} />
        <Route path="/contact" element={<ContactUsPage />} />
        <Route path="/aboutus" element={<AboutUsPage />} />
        <Route path="/university" element={<Univloginsignup />} />
        <Route path="/resetpassword" element={<Resetpassword />} />
        {/* student routes  */}
        <Route
          path="/student-dashboard"
          element={
            <StudentProtectedRoute>
              <StudentDashboard />
            </StudentProtectedRoute>
          }
        />
        <Route
          path="/resume-upload"
          element={
            <StudentProtectedRoute>
              <ResumeUpload />
            </StudentProtectedRoute>
          }
        />
        <Route
          path="/apply-job"
          element={
            <StudentProtectedRoute>
              <ApplyJob />
            </StudentProtectedRoute>
          }
        />
        <Route
          path="/applied-jobs"
          element={
            <StudentProtectedRoute>
              <AppliedJobs />
            </StudentProtectedRoute>
          }
        />
        <Route
          path="/create-resume"
          element={
         //   <StudentProtectedRoute>
            <ResumeProvider>
              <LinkedInput />
            </ResumeProvider>
        //  </StudentProtectedRoute>
          }
        />
        <Route
          path="/create-manual-resume"
          element={
          //  <StudentProtectedRoute>
            <ResumeProvider>
              <GenerateResume />
            </ResumeProvider>
          // </StudentProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <StudentProtectedRoute>
              <Profile />
            </StudentProtectedRoute>
          }
        />
        <Route
          path="/ats-score"
          element={
            // <StudentProtectedRoute>
              <ATSResume />
            // </StudentProtectedRoute>
          }
        />
        {/* Dashboard Routes - these should have the dashboard styling */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <CreateJob setJobs={setJobs} />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/job-list"
          element={
            <DashboardLayout>
              <JobList jobs={jobs} setJobs={setJobs} />
            </DashboardLayout>
          }
        />

        {/* Recruiter Dashboard Routes */}
        <Route path="/recruiter" element={<RecruiterDashboard />}>
          <Route index element={<RecruiterHome />} />
          <Route path="university-access" element={<UniversityAccess />} />
          <Route path="jobs" element={<RecruiterJobList />} />
          <Route path="jobs/:jobId" element={<RecruiterJobDetailPage jobs={jobs} />} />
        </Route>
        
        <Route path="/company/" element={<CompanyDashboard />} />
        <Route path="/signup" element={<Student_Signup />} />
        <Route path="/login" element={<Student_Login />} />
        <Route path="/forget-password" element={<Student_ForgetPassword />} />
        <Route path="/reset-password" element={<Student_ResetPassword />} />
        <Route path="/recruiter-login" element={<RecruiterLogin />} />
        <Route path="/recruiter-signup" element={<RecruiterSignup />} />

        <Route path="/admin-login" element={<AdminLogin/>} />
        <Route
          path="/registered-students"
          element={
            <AdminProtectedRoute>
                <RegisteredStudents/>
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/registered-employers"
          element={
            <AdminProtectedRoute>
                <RegisteredEmployers/>
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <AdminProtectedRoute>
                <Admin/>
            </AdminProtectedRoute>
          }
        />
        
        
        
        <Route
          path="/access-requests"
          element={
            <DashboardLayout>
              <AccessRequests />
            </DashboardLayout>
          }
        />
      
        {/* Catch-all for 404 handling */}
        <Route path="*" element={<P404 />} />
      </Routes>
    </BrowserRouter>
  );
};
export default App;