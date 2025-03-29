import express from 'express';
import NotificationController from '../controllers/NotificationController.js';

const router = express.Router();

// All routes are assumed to be protected (add verifyToken in index.js or here)
router.get('/', NotificationController.getUserNotifications);
router.put('/:id/read', NotificationController.markNotificationAsRead);

export default router;
