import {
    getNotificationsForUser,
    markNotificationAsRead,
  } from '../service/notificationservice.js';
  
  class NotificationController {
    static async getUserNotifications(req, res) {
      try {
        const userId = req.user.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
  
        const notificationData = await getNotificationsForUser(userId, page, limit);
  
        res.json(notificationData);
      } catch (err) {
        res.status(500).json({
          message: "Failed to fetch notifications",
          error: err.message,
        });
      }
    }
  
    static async markNotificationAsRead(req, res) {
      try {
        const notificationId = req.params.id;
        const userId = req.user.id;
  
        const result = await markNotificationAsRead(notificationId, userId);
  
        if (!result) {
          return res.status(404).json({ message: "Notification not found" });
        }
  
        res.json({ message: "Notification marked as read" });
      } catch (err) {
        res.status(500).json({
          message: "Failed to mark notification as read",
          error: err.message,
        });
      }
    }
  }
  
  export default NotificationController;
  