import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Students',
    required: true
  },
  message: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  read: {
    type: Boolean,
    default: false
  },
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'jobs'
  },
});

notificationSchema.index({ user: 1, read: 1 }); // Compound index
notificationSchema.index({ createdAt: -1 }); // For sorting

const NotificationModel = mongoose.model('Notification', notificationSchema);

export default NotificationModel;