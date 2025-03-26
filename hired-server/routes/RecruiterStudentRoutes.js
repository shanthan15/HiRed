// routes/RecruiterStudentRoutes.js
import express from "express";
import RecruiterStudentController from "../controllers/RecruiterStudentController.js";
import verifyToken from "../middleware/RecruiterVerifyToken.js"; // Assuming you have this middleware

const router = express.Router();

// Get all applicants for a specific job
router.get("/jobs/:jobId/applicants", verifyToken, RecruiterStudentController.getJobApplicants);

// Get details for a specific applicant
router.get("/jobs/:jobId/applicants/:applicantId", verifyToken, RecruiterStudentController.getApplicantDetails);

export default router;