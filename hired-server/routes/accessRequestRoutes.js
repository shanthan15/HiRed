// routes/accessRequestRoutes.js
import express from 'express';
import AccessRequestController from '../controllers/accessRequestController.js';
import verifyToken from './verifyToken.js';

const router = express.Router();
const controller = new AccessRequestController();

// Get all requests for current recruiter
router.get('/', verifyToken, controller.getAllRequests);

// Create new access request
router.post('/', verifyToken, controller.createRequest);

// Delete/revoke request
router.delete('/:id', verifyToken, controller.deleteRequest);

export default router;