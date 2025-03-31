// routes/universityRecruiterRoutes.js
import express from 'express';
import UniversityRecruiterController from '../controllers/universityRecruiterController.js';
import verifyToken from '../middleware/indexVerifyToken.js';

const router = express.Router();
const controller = new UniversityRecruiterController();

// Routes for university to access recruiter information
router.get('/recruiters', verifyToken, controller.getAllRecruiters);
router.get('/recruiterinfo/:id', verifyToken, controller.getRecruiterInfo);

export default router;