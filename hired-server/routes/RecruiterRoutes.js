import express from 'express';
import RecruiterAuthController from '../controllers/recruiterAuthController.js';
import verifyToken from "../middleware/RecruiterVerifyToken.js";
const router = express.Router();
const controller = new RecruiterAuthController();

// Protected routes (auth required)
router.get('/', verifyToken, controller.getAllRecruiters);
router.get('/:id', verifyToken, controller.getRecruiter);
router.put('/:id', verifyToken, controller.updateRecruiter);

export default router;