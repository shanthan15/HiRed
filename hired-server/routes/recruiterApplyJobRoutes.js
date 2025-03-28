// routes/recruiterJobRoutes.js
import express from "express";
import { applyToRecruiterJob, getAppliedRecruiterJobs } from "../controllers/recruiterApplyJobController.js";
import verifyToken from "../middleware/indexVerifyToken.js";

const router = express.Router();

// Apply to Recruiter Job
router.post("/recruiter-jobs/:jobId/apply", verifyToken, applyToRecruiterJob);

// Get Applied Recruiter Jobs
router.get("/recruiter-jobs/applied", verifyToken, getAppliedRecruiterJobs);

export default router;