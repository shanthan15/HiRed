// routes/studentJobRoutes.js
import express from "express";
import StudentJobController from "../controllers/studentJobController.js";
import verifyToken from "../middleware/indexVerifyToken.js"; // Use the student token verification

const router = express.Router();
const controller = new StudentJobController();

// GET all universities for dropdown list
router.get("/universities", verifyToken, controller.getAllUniversities);

// GET all jobs available to students
router.get("/", verifyToken, controller.getAllJobs);

// GET a specific job by ID
router.get("/:id", verifyToken, controller.getJobById);

// Apply for a job
router.post("/:id/apply", verifyToken, controller.applyForJob);

export default router;