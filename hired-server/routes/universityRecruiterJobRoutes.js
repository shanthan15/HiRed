// routes/universityRecruiterJobRoutes.js
import express from "express";
import RecruiterJobController from "../controllers/recruiterJobController.js";
// Import the verifyToken from index.js instead of the local one
// You'll need to export this function from index.js
import verifyToken from '../middleware/indexVerifyToken.js';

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

export default router;