import NotificationModel from "../models/Notification.js";
import StudentModel from "../models/Students.js";

// Function to create notifications for a new job
export async function createJobNotifications(
  jobId,
  universityId,
  universityName,
  jobDetails
) {
  try {
    if (universityId) {
      const students = await StudentModel.find({ university: universityId });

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
    // Log the error for debugging
    console.error("Error occurred while sending notifications:", error);
  
    // Optionally, throw a custom error with a user-friendly message
    throw new Error("An error occurred while sending notifications. Please try again later.");
}
}

// Function to get notifications for a user (with pagination)
export async function getNotificationsForUser(userId, page = 1, limit = 10) {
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
    // Log the error for debugging
    console.error("Error occurred while fetching notifications:", error);

    // Optionally, you can throw a custom error or message
    throw new Error("An error occurred while retrieving notifications. Please try again later.");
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
    // Handle specific errors
    if (error.name === 'CastError') {
      // Handle the case where the ID is invalid
      console.error('Invalid notification or user ID');
      throw new Error('Invalid notification or user ID');
    } else {
      // Log and rethrow other errors
      console.error('An error occurred while marking the notification as read', error);
      throw error;
    }
  }
}
