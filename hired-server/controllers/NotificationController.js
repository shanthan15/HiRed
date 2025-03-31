import {
  getNotificationsForUser,
  markNotificationAsRead,
} from '../service/notificationservice.js';
import { handleControllerResponse } from '../utils/controllerWrapper.js';

const NotificationController = {
  getUserNotifications: handleControllerResponse(async (req, res) => {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const notificationData = await getNotificationsForUser(userId, page, limit);
    res.json(notificationData);
  }),

  markNotificationAsRead: handleControllerResponse(async (req, res) => {
    const notificationId = req.params.id;
    const userId = req.user.id;

    const result = await markNotificationAsRead(notificationId, userId);
    if (!result) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.json({ message: "Notification marked as read" });
  }),
};

export default NotificationController;
