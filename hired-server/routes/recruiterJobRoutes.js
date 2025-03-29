// routes/recruiterJobRoutes.js
import express from "express";
import RecruiterJobController from "../controllers/recruiterJobController.js";
import verifyToken from "../middleware/RecruiterVerifyToken.js"; // Use your existing auth middleware

const router = express.Router();
const controller = new RecruiterJobController();

// GET all universities for dropdown list
router.get("/universities", verifyToken, controller.getAllUniversities);

// GET all jobs for a recruiter
router.get("/", verifyToken, controller.getAllJobs);

// GET a specific job by ID
router.get("/:id", verifyToken, controller.getJobById);

// POST create a new job
router.post("/", verifyToken, controller.createJob);

// PUT update a job
router.put("/:id", verifyToken, controller.updateJob);

// DELETE a job
router.delete("/:id", verifyToken, controller.deleteJob);

// New endpoint: Update applicant status
router.put("/:id/applicants/:applicantId", verifyToken, controller.updateApplicantStatus);

export default router;