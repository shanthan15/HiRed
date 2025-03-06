import NotificationModel from "../models/Notification.js";
import JobModel from "../models/Job.js";
import UniversityModel from "../models/University.js";
import StudentModel from "../models/Students.js";

// Function to create notifications for a new job
export async function createJobNotifications(
  jobId,
  universityId,
  universityName,
  jobDetails
) {
  console.log("createJobNotifications called!");
  console.log("jobId:", jobId);
  console.log("universityId:", universityId);
  console.log("universityName:", universityName);
  console.log("jobDetails:", jobDetails);
  try {
    if (universityId) {
      const students = await StudentModel.find({ university: universityId });
      console.log("Students found:", students); // Add this line

      const notificationPromises = students.map((student) => {
        const notificationModel = new NotificationModel({
          user: student._id,
          message: `New job listing posted by your university: ${universityName} - ${jobDetails.title}`,
          job: jobId, // Use the job ID directly
        });
        return notificationModel.save();
      });

      await Promise.all(notificationPromises);
    }
  } catch (error) {
    console.error("Error creating job notifications:", error);
    throw error; // Re-throw to let the caller handle it
  }
}

// Function to get notifications for a user (with pagination)
export async function getNotificationsForUser(userId, page = 1, limit = 10) {
  console.log(userId, page, limit);
  try {
    const skip = (page - 1) * limit;

    const notifications = await NotificationModel.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("job") // Populate the job field if needed
      .exec();

    const totalNotifications = await NotificationModel.countDocuments({
      user: userId,
    });

    return {
      notifications,
      currentPage: page,
      totalPages: Math.ceil(totalNotifications / limit),
      totalNotifications: totalNotifications,
    };
  } catch (error) {
    console.error("Error getting notifications:", error);
    throw error;
  }
}

// Function to mark a notification as read
export async function markNotificationAsRead(notificationId, userId) {
  try {
    const notification = await NotificationModel.findOne({
      _id: notificationId,
      user: userId,
    });

    if (!notification) {
      return null; // Or throw an error if you prefer
    }

    notification.read = true;
    await notification.save();

    return { message: "Notification marked as read" }; // Or return the updated notification
  } catch (error) {
    console.error("Error marking notification as read:", error);
    throw error;
  }
}
