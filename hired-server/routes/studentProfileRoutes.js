import express from 'express';
import { getStudentProfile, updateStudentProfile } from '../controllers/studentProfileController.js';
import verifyToken from '../middleware/indexVerifyToken.js';

const router = express.Router();

// GET student profile
router.get("/api/student/profile", verifyToken, getStudentProfile);

// PUT student profile
router.put("/api/student/profile", verifyToken, updateStudentProfile);

export default router;
