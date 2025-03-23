// routes/JobRoutes.js
import express from 'express';
import JobController from '../controllers/JobController.js';

const router = express.Router();

// With global authentication middleware applied in index.js, we don't import or attach it here.
router.post('/:jobId/mark-applied', JobController.markJobAsApplied);

router.get('/with-status', JobController.getJobsForStudent); // GET /student/jobs

export default router;
