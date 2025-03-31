import NotificationController from '../controllers/NotificationController.js';
import { 
  getNotificationsForUser, 
  markNotificationAsRead 
} from '../service/notificationservice.js';

jest.mock('../service/notificationservice.js');

describe('NotificationController', () => {
  const mockRequest = (user = {}, params = {}, query = {}) => ({
    user,
    params,
    query
  });

  const mockResponse = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn()
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getUserNotifications', () => {
    it('should return notifications with pagination data', async () => {
      const req = mockRequest(
        { id: 'user123' },
        {},
        { page: '2', limit: '5' }
      );
      const res = mockResponse();
      const mockData = {
        notifications: [{ id: 1 }],
        totalPages: 3,
        currentPage: 2
      };

      getNotificationsForUser.mockResolvedValue(mockData);

      await NotificationController.getUserNotifications(req, res);

      expect(getNotificationsForUser).toHaveBeenCalledWith('user123', 2, 5);
      expect(res.json).toHaveBeenCalledWith(mockData);
    });

    it('should handle invalid page/limit parameters', async () => {
      const req = mockRequest(
        { id: 'user123' },
        {},
        { page: 'invalid', limit: 'invalid' }
      );
      const res = mockResponse();
      const mockData = {
        notifications: [{ id: 1 }],
        totalPages: 1,
        currentPage: 1
      };

      getNotificationsForUser.mockResolvedValue(mockData);

      await NotificationController.getUserNotifications(req, res);

      expect(getNotificationsForUser).toHaveBeenCalledWith('user123', 1, 10);
    });

    it('should handle service errors', async () => {
      const req = mockRequest({ id: 'user123' });
      const res = mockResponse();
      const error = new Error('Database error');

      getNotificationsForUser.mockRejectedValue(error);

      await NotificationController.getUserNotifications(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Failed to fetch notifications',
        error: 'Database error'
      });
    });
  });

  describe('markNotificationAsRead', () => {
    it('should successfully mark notification as read', async () => {
      const req = mockRequest(
        { id: 'user123' },
        { id: 'notification123' }
      );
      const res = mockResponse();

      markNotificationAsRead.mockResolvedValue(true);

      await NotificationController.markNotificationAsRead(req, res);

      expect(markNotificationAsRead).toHaveBeenCalledWith('notification123', 'user123');
      expect(res.json).toHaveBeenCalledWith({ 
        message: 'Notification marked as read' 
      });
    });

    it('should return 404 if notification not found', async () => {
      const req = mockRequest(
        { id: 'user123' },
        { id: 'invalid123' }
      );
      const res = mockResponse();

      markNotificationAsRead.mockResolvedValue(false);

      await NotificationController.markNotificationAsRead(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ 
        message: 'Notification not found' 
      });
    });

    it('should handle service errors', async () => {
      const req = mockRequest(
        { id: 'user123' },
        { id: 'notification123' }
      );
      const res = mockResponse();
      const error = new Error('Update failed');

      markNotificationAsRead.mockRejectedValue(error);

      await NotificationController.markNotificationAsRead(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Failed to mark notification as read',
        error: 'Update failed'
      });
    });
  });
});