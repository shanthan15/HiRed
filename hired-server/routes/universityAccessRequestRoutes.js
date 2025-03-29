// routes/universityAccessRequestRoutes.js
import express from 'express';
import UniversityAccessRequestController from '../controllers/universityAccessRequestController.js';
import verifyToken from '../middleware/indexVerifyToken.js';

const router = express.Router();
const controller = new UniversityAccessRequestController();

// Get all requests for current university
router.get('/', verifyToken, controller.getAllRequests);

// Create new access request (if needed)
router.post('/', verifyToken, controller.createRequest);

// Approve a request
router.put('/:id/approve', verifyToken, controller.approveRequest);

// Revoke a request
router.put('/:id/revoke', verifyToken, controller.revokeRequest);

// Delete/reject request
router.delete('/:id', verifyToken, controller.deleteRequest);

export default router;