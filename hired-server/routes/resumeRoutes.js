import express from 'express';
import { resumeController } from '../controllers/resumeController.js';

const router = express.Router();


router.get('/', resumeController.getResumes);


export { router as resumeRoutes };