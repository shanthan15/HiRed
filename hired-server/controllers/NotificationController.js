import {
  getNotificationsForUser,
  markNotificationAsRead,
} from '../service/notificationservice.js';
import { handleControllerResponse } from '../utils/controllerWrapper.js';

/**
 * @namespace NotificationController
 * @description Controller to manage user notifications, including retrieval and read status updates.
 */

const NotificationController = {
  
  /**
   * @function getUserNotifications
   * @description Retrieves paginated notifications for the currently authenticated user.
   *
   * @param {Object} req - Express request object
   * @param {Object} req.user - Authenticated user object
   * @param {string} req.user.id - ID of the logged-in user
   * @param {Object} req.query - Query parameters
   * @param {number} [req.query.page=1] - Page number for pagination
   * @param {number} [req.query.limit=10] - Number of notifications per page
   * @param {Object} res - Express response object
   *
   * @returns {Object} JSON array of notifications with pagination metadata
   */
  getUserNotifications: handleControllerResponse(async (req, res) => {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const notificationData = await getNotificationsForUser(userId, page, limit);
    res.json(notificationData);
  }),

  /**
   * @function markNotificationAsRead
   * @description Marks a specific notification as read for the logged-in user.
   *
   * @param {Object} req - Express request object
   * @param {string} req.params.id - ID of the notification to mark as read
   * @param {Object} req.user - Authenticated user object
   * @param {string} req.user.id - ID of the logged-in user
   * @param {Object} res - Express response object
   *
   * @returns {Object} JSON confirmation or 404 error if notification not found
   */
  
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
