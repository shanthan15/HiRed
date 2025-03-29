// routes/JobRoutes.js
import express from 'express';
import JobController from '../controllers/JobController.js';

const router = express.Router();

// With global authentication middleware applied in index.js, we don't import or attach it here.
router.post('/:jobId/mark-applied', JobController.markJobAsApplied);

router.get('/with-status', JobController.getJobsForStudent); // GET /student/jobs

router.get('/all', JobController.getAllJobs);
router.get('/view/:id', JobController.getJobById);

router.post('/create', JobController.createJob); // Accessible at /student/jobs/create

router.put('/update/:id', JobController.updateJob);   // PUT /student/jobs/update/:id
router.delete('/delete/:id', JobController.deleteJob); // DELETE /student/jobs/delete/:id

router.post('/:jobId/apply', JobController.applyToJob);
router.get('/applied', JobController.getAppliedJobs);

router.get('/university', JobController.getJobsByUniversity);


export default router;