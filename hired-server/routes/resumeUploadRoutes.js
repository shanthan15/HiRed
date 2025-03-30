import express from 'express';
import { uploadResume, createResume } from '../controllers/resumeUploadController.js';
import verifyToken from '../middleware/indexVerifyToken.js';
import diskupload from '../middleware/diskupload.js'; // assuming you have this middleware

const router = express.Router();

// Route for uploading a resume
router.post('/resume/upload', verifyToken, diskupload.single('resume'), uploadResume);

// Route for creating a resume manually
router.post('/resume/create', verifyToken, createResume);

export default router;
