// routes/recruiterAuthRoutes.js (updated)
import express from 'express';
import RecruiterAuthController from '../controllers/recruiterAuthController.js';
import verifyToken from "../middleware/RecruiterVerifyToken.js";
const router = express.Router();
const controller = new RecruiterAuthController();

// Recruiter Signup and Login (no auth required)
router.post('/signup', controller.signup);
router.post('/login', controller.login);

// Protected routes (auth required)
router.get('/recruiters', verifyToken, controller.getAllRecruiters);
router.get('/recruiters/:id', verifyToken, controller.getRecruiter);
router.put('/recruiters/:id', verifyToken, controller.updateRecruiter);

export default router;