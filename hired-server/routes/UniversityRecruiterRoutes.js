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

// Same routes but using the token verification from index.js
// router.get('/', verifyToken, controller.getAllRecruiters);
// router.get('/:id', verifyToken, controller.getRecruiter);
// router.put('/:id', verifyToken, controller.updateRecruiter);

// export default router;