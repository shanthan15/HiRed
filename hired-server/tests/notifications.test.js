import {
    getNotificationsForUser,
    createJobNotifications,
    markNotificationAsRead
} from '../controllers/notifications.js';
import NotificationModel from '../models/Notification.js';
import StudentModel from '../models/Students.js';
import mongoose from 'mongoose';

jest.mock('../models/Notification.js');
jest.mock('../models/Students.js');

describe('Notifications Service', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('createJobNotifications', () => {
        it('should create notifications for students of a university', async () => {
            const jobId = new mongoose.Types.ObjectId();
            const universityId = new mongoose.Types.ObjectId();
            const universityName = 'Test University';
            const jobDetails = { title: 'Software Engineer' };
            const students = [{ _id: new mongoose.Types.ObjectId() }, { _id: new mongoose.Types.ObjectId() }];

            StudentModel.find.mockResolvedValue(students);
            NotificationModel.prototype.save = jest.fn().mockResolvedValue({});

            await createJobNotifications(jobId, universityId, universityName, jobDetails);

            expect(StudentModel.find).toHaveBeenCalledWith({ university: universityId });
            expect(NotificationModel.prototype.save).toHaveBeenCalledTimes(students.length);
        });

        it('should handle the case when universityId is null', async () => {
            const jobId = new mongoose.Types.ObjectId();
            const universityId = null; // Test null case
            const universityName = 'Test University';
            const jobDetails = { title: 'Software Engineer' };

            StudentModel.find.mockResolvedValue([]); // No students found
            NotificationModel.prototype.save = jest.fn();

            await createJobNotifications(jobId, universityId, universityName, jobDetails);

            expect(StudentModel.find).not.toHaveBeenCalled();
            expect(NotificationModel.prototype.save).not.toHaveBeenCalled();
        });

        it('should handle errors during student retrieval', async () => {
            const jobId = new mongoose.Types.ObjectId();
            const universityId = new mongoose.Types.ObjectId();
            const universityName = 'Test University';
            const jobDetails = { title: 'Software Engineer' };

            const errorMessage = 'Failed to fetch students';
            StudentModel.find.mockRejectedValue(new Error(errorMessage));

            await expect(createJobNotifications(jobId, universityId, universityName, jobDetails))
                .rejects.toThrow(errorMessage);
        });

        it('should handle errors during notification saving', async () => {
            const jobId = new mongoose.Types.ObjectId();
            const universityId = new mongoose.Types.ObjectId();
            const universityName = 'Test University';
            const jobDetails = { title: 'Software Engineer' };
            const students = [{ _id: new mongoose.Types.ObjectId() }];
            const errorMessage = 'Failed to save notification';

            StudentModel.find.mockResolvedValue(students);
            NotificationModel.prototype.save = jest.fn().mockRejectedValue(new Error(errorMessage));

            await expect(createJobNotifications(jobId, universityId, universityName, jobDetails))
                .rejects.toThrow(errorMessage);
        });

        it('should not create notifications if no students are found', async () => {
            const jobId = new mongoose.Types.ObjectId();
            const universityId = new mongoose.Types.ObjectId();
            const universityName = 'Test University';
            const jobDetails = { title: 'Software Engineer' };

            StudentModel.find.mockResolvedValue([]); // No students found
            NotificationModel.prototype.save = jest.fn();

            await createJobNotifications(jobId, universityId, universityName, jobDetails);

            expect(StudentModel.find).toHaveBeenCalledWith({ university: universityId });
            expect(NotificationModel.prototype.save).not.toHaveBeenCalled();
        });
    });

    describe('getNotificationsForUser', () => {
        it('should return paginated notifications for a user', async () => {
            const userId = new mongoose.Types.ObjectId();
            const notifications = [{ _id: new mongoose.Types.ObjectId(), message: 'Test Notification' }];
            const page = 1;
            const limit = 10;

            NotificationModel.find.mockReturnValue({
                sort: jest.fn().mockReturnThis(),
                skip: jest.fn().mockReturnThis(),
                limit: jest.fn().mockReturnThis(),
                populate: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(notifications)
            });
            NotificationModel.countDocuments.mockResolvedValue(1);

            const result = await getNotificationsForUser(userId, page, limit);

            expect(NotificationModel.find).toHaveBeenCalledWith({ user: userId });
            expect(result.notifications).toEqual(notifications);
            expect(result.totalPages).toBe(1);
        });

        it('should handle errors when fetching notifications', async () => {
            const userId = new mongoose.Types.ObjectId();
            const page = 1;
            const limit = 10;
            const errorMessage = 'Database error';

            NotificationModel.find.mockReturnValue({
                sort: jest.fn().mockReturnThis(),
                skip: jest.fn().mockReturnThis(),
                limit: jest.fn().mockReturnThis(),
                populate: jest.fn().mockReturnThis(),
                exec: jest.fn().mockRejectedValue(new Error(errorMessage)) // Mock rejection
            });

            await expect(getNotificationsForUser(userId, page, limit)).rejects.toThrow(errorMessage);
        });

        it('should handle errors when counting documents', async () => {
            const userId = new mongoose.Types.ObjectId();
            const page = 1;
            const limit = 10;
            const errorMessage = 'Database error counting documents';

            NotificationModel.find.mockReturnValue({
                sort: jest.fn().mockReturnThis(),
                skip: jest.fn().mockReturnThis(),
                limit: jest.fn().mockReturnThis(),
                populate: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue([])
            });
            NotificationModel.countDocuments.mockRejectedValue(new Error(errorMessage));

            await expect(getNotificationsForUser(userId, page, limit)).rejects.toThrow(errorMessage);
        });

        it('should calculate totalPages correctly when totalNotifications is not a multiple of limit', async () => {
            const userId = new mongoose.Types.ObjectId();
            const notifications = [{ _id: new mongoose.Types.ObjectId(), message: 'Test Notification' }];
            const page = 1;
            const limit = 10;

            NotificationModel.find.mockReturnValue({
                sort: jest.fn().mockReturnThis(),
                skip: jest.fn().mockReturnThis(),
                limit: jest.fn().mockReturnThis(),
                populate: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(notifications)
            });
            NotificationModel.countDocuments.mockResolvedValue(11); // Total Notifications is now 11, so the page should round up correctly

            const result = await getNotificationsForUser(userId, page, limit);

            expect(result.totalPages).toBe(2);
        });
        it('should handle the case where no notifications are returned', async () => {
            const userId = new mongoose.Types.ObjectId();
            const page = 1;
            const limit = 10;

            NotificationModel.find.mockReturnValue({
                sort: jest.fn().mockReturnThis(),
                skip: jest.fn().mockReturnThis(),
                limit: jest.fn().mockReturnThis(),
                populate: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue([]) // Mock no notifications
            });
            NotificationModel.countDocuments.mockResolvedValue(0); // Mock no total notifications

            const result = await getNotificationsForUser(userId, page, limit);

            expect(result.notifications).toEqual([]);
            expect(result.totalPages).toBe(0); // Ensure totalPages is 0 if there are no notifications
        });

        it('should return empty result if page is zero or negative', async () => {
            const userId = new mongoose.Types.ObjectId();
            const result = await getNotificationsForUser(userId, 0, 10); // Invalid page

            expect(result.notifications).toEqual([]);
            expect(result.totalPages).toBe(0);
        });
    });

    describe('markNotificationAsRead', () => {
        it('should mark a notification as read', async () => {
            const notificationId = new mongoose.Types.ObjectId();
            const userId = new mongoose.Types.ObjectId();
            const notification = { _id: notificationId, user: userId, read: false, save: jest.fn().mockResolvedValue() }; // Mock save to resolve

            NotificationModel.findOne.mockResolvedValue(notification);

            const result = await markNotificationAsRead(notificationId, userId);

            expect(NotificationModel.findOne).toHaveBeenCalledWith({ _id: notificationId, user: userId });
            expect(notification.read).toBe(true);
            expect(notification.save).toHaveBeenCalled();
            expect(result).toEqual({ message: "Notification marked as read" });
        });

        it('should return null if notification is not found', async () => {
            const notificationId = new mongoose.Types.ObjectId();
            const userId = new mongoose.Types.ObjectId();

            NotificationModel.findOne.mockResolvedValue(null);

            const result = await markNotificationAsRead(notificationId, userId);

            expect(NotificationModel.findOne).toHaveBeenCalledWith({ _id: notificationId, user: userId });
            expect(result).toBeNull();
        });

        it('should handle errors when marking notification as read', async () => {
            const notificationId = new mongoose.Types.ObjectId();
            const userId = new mongoose.Types.ObjectId();
            const errorMessage = 'Failed to save notification';

            const notification = {
                _id: notificationId,
                user: userId,
                read: false,
                save: jest.fn().mockRejectedValue(new Error(errorMessage)) // Mock save rejection
            };

            NotificationModel.findOne.mockResolvedValue(notification);

            await expect(markNotificationAsRead(notificationId, userId)).rejects.toThrow(errorMessage);
        });
    });
});