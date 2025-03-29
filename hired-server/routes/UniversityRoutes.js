// routes/UniversityRoutes.js
import express from 'express';
import UniversityController from '../controllers/UniversityController.js';

const router = express.Router();

router.get('/', UniversityController.getAllUniversities); // GET /universities

export default router;
