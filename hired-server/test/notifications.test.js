import mongoose from "mongoose";
import NotificationModel from "../models/Notification.js";
import StudentModel from "../models/Students.js";
import { createJobNotifications, getNotificationsForUser, markNotificationAsRead } from "../service/notificationservice.js";
import { jest } from '@jest/globals';

jest.mock("../models/Notification.js");
jest.mock("../models/Students.js");

describe("Notifications Service", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should handle errors in createJobNotifications", async () => {
    const jobId = new mongoose.Types.ObjectId();
    const universityId = new mongoose.Types.ObjectId();
    const universityName = "Test University";
    const jobDetails = { title: "Software Engineer" };

    // Force an error by mocking StudentModel.find to throw an error
    jest.spyOn(StudentModel, "find").mockImplementation(() => {
      throw new Error("An error occurred while sending notifications. Please try again later.");
    });

    await expect(
      createJobNotifications(jobId, universityId, universityName, jobDetails)
    ).rejects.toThrow("An error occurred while sending notifications. Please try again later");

    // ✅ Now the catch block (Line 41) is executed
    jest.restoreAllMocks(); // Clean up mocks after the test
  });


  it("should create notifications for students of a university", async () => {
    const jobId = new mongoose.Types.ObjectId();
    const universityId = new mongoose.Types.ObjectId();
    const universityName = "Test University";
    const jobDetails = { title: "Software Engineer" };

    const students = [
      { _id: new mongoose.Types.ObjectId() },
      { _id: new mongoose.Types.ObjectId() }
    ];

    StudentModel.find.mockResolvedValue(students);
    NotificationModel.prototype.save = jest.fn().mockResolvedValue({});

    await createJobNotifications(jobId, universityId, universityName, jobDetails);

    expect(NotificationModel.prototype.save).toHaveBeenCalledTimes(students.length);
  });

  it("should handle case when no students are found for a university", async () => {
    const jobId = new mongoose.Types.ObjectId();
    const universityId = new mongoose.Types.ObjectId();
    const universityName = "Test University";
    const jobDetails = { title: "Software Engineer" };

    StudentModel.find.mockResolvedValue([]);

    await createJobNotifications(jobId, universityId, universityName, jobDetails);

    expect(NotificationModel.prototype.save).not.toHaveBeenCalled();
  });

  it("should not create notifications if universityId is not provided", async () => {
    const jobId = new mongoose.Types.ObjectId();
    const universityId = null;  // No university ID
    const universityName = "Test University";
    const jobDetails = { title: "Software Engineer" };

    await createJobNotifications(jobId, universityId, universityName, jobDetails);

    expect(StudentModel.find).not.toHaveBeenCalled();
    expect(NotificationModel.prototype.save).not.toHaveBeenCalled();
  });

  it("should handle error when saving notifications", async () => {
    const jobId = new mongoose.Types.ObjectId();
    const universityId = new mongoose.Types.ObjectId();
    const universityName = "Test University";
    const jobDetails = { title: "Software Engineer" };

    const students = [
      { _id: new mongoose.Types.ObjectId() },
      { _id: new mongoose.Types.ObjectId() }
    ];

    StudentModel.find.mockResolvedValue(students);
    
    // Simulate failure in saving notifications
    NotificationModel.prototype.save = jest.fn().mockRejectedValue(new Error("An error occurred while sending notifications. Please try again later."));

    await expect(createJobNotifications(jobId, universityId, universityName, jobDetails)).rejects.toThrow("An error occurred while sending notifications. Please try again later.");

    expect(NotificationModel.prototype.save).toHaveBeenCalledTimes(students.length);
  });

  it("should retrieve notifications with pagination", async () => {
    const userId = new mongoose.Types.ObjectId();
    const notifications = [
      { _id: new mongoose.Types.ObjectId(), message: "Notification 1", job: new mongoose.Types.ObjectId() },
      { _id: new mongoose.Types.ObjectId(), message: "Notification 2", job: new mongoose.Types.ObjectId() }
    ];

    NotificationModel.find.mockReturnValue({
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue(notifications),
    });

    NotificationModel.countDocuments.mockResolvedValue(notifications.length);

    const result = await getNotificationsForUser(userId, 1, 2);

    expect(result.notifications.length).toBe(2);
    expect(result.totalNotifications).toBe(2);
  });

  it("should mark a notification as read", async () => {
    const notificationId = new mongoose.Types.ObjectId();
    const userId = new mongoose.Types.ObjectId();
    const notification = { _id: notificationId, user: userId, read: false, save: jest.fn().mockResolvedValue() };

    NotificationModel.findOne.mockResolvedValue(notification);

    const result = await markNotificationAsRead(notificationId, userId);

    expect(result).toEqual({ message: "Notification marked as read" });
    expect(notification.save).toHaveBeenCalled();
  });

  it("should return null if notification not found", async () => {
    const notificationId = new mongoose.Types.ObjectId();
    const userId = new mongoose.Types.ObjectId();

    NotificationModel.findOne.mockResolvedValue(null);

    const result = await markNotificationAsRead(notificationId, userId);

    expect(result).toBeNull();
  });

  it("should handle errors in createJobNotifications", async () => {
    const jobId = new mongoose.Types.ObjectId();
    const universityId = new mongoose.Types.ObjectId();
    const universityName = "Test University";
    const jobDetails = { title: "Software Engineer" };

    StudentModel.find.mockRejectedValue(new Error("An error occurred while sending notifications. Please try again later."));

    await expect(createJobNotifications(jobId, universityId, universityName, jobDetails)).rejects.toThrow("An error occurred while sending notifications. Please try again later.");
  });

  it("should handle errors in getNotificationsForUser", async () => {
    const userId = new mongoose.Types.ObjectId();

    NotificationModel.find.mockReturnValue({
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      exec: jest.fn().mockRejectedValue(new Error("An error occurred while retrieving notifications. Please try again later.")),
    });

    await expect(getNotificationsForUser(userId, 1, 2)).rejects.toThrow("An error occurred while retrieving notifications. Please try again later.");
  });

  it("should handle errors in markNotificationAsRead", async () => {
    const notificationId = new mongoose.Types.ObjectId();
    const userId = new mongoose.Types.ObjectId();

    NotificationModel.findOne.mockRejectedValue(new Error("An error occurred while retrieving notifications. Please try again later."));

    await expect(markNotificationAsRead(notificationId, userId)).rejects.toThrow("An error occurred while retrieving notifications. Please try again later.");
  });

  it("should return empty notifications if user has no notifications", async () => {
    const userId = new mongoose.Types.ObjectId();

    NotificationModel.find.mockReturnValue({
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue([]),
    });

    NotificationModel.countDocuments.mockResolvedValue(0);

    const result = await getNotificationsForUser(userId, 1, 2);

    expect(result.notifications.length).toBe(0);
    expect(result.totalNotifications).toBe(0);
  });
});
