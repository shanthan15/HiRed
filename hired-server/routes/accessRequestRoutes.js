// routes/accessRequestRoutes.js
import express from 'express';
import AccessRequestController from '../controllers/accessRequestController.js';
import verifyToken from '../middleware/RecruiterVerifyToken.js';

const router = express.Router();
const controller = new AccessRequestController();

// Get all requests for current recruiter
router.get('/', verifyToken, controller.getAllRequests);

// Create new access request
router.post('/', verifyToken, controller.createRequest);

// Approve a request (set status to 1)
router.put('/:id/approve', verifyToken, controller.approveRequest);

// Revoke a request (set status back to 0)
router.put('/:id/revoke', verifyToken, controller.revokeRequest);

// Delete/reject request
router.delete('/:id', verifyToken, controller.deleteRequest);

export default router;