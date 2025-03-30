// routes/universityRecruiterJobRoutes.js
import express from "express";
import UniversityRecruiterJobController from "../controllers/universityRecruiterJobController.js";
import universityAuthMiddleware from "../middleware/indexVerifyToken.js";

const router = express.Router();
const universityRecruiterJobController = new UniversityRecruiterJobController();

// Existing GET routes
router.get('/university/:universityId', universityAuthMiddleware, universityRecruiterJobController.getRecruiterJobsForUniversity);
router.get('/:id', universityAuthMiddleware, universityRecruiterJobController.getRecruiterJobById);

// New PUT route for updating a recruiter job
router.put('/:id', universityAuthMiddleware, universityRecruiterJobController.updateRecruiterJob);

// New DELETE route for deleting a recruiter job
router.delete('/:id', universityAuthMiddleware, universityRecruiterJobController.deleteRecruiterJob);

export default router;
