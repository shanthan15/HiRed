// routes/recruiterAuthRoutes.js
import express from 'express';
import RecruiterAuthController from '../controllers/recruiterAuthController.js';

const router = express.Router();
const controller = new RecruiterAuthController();

// Recruiter Signup
router.post('/signup', controller.signup);

// Recruiter Login
router.post('/login', controller.login);

export default router;