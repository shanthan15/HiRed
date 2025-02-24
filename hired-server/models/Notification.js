import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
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
    ref: 'Job'
  }
});

const NotificationModel = mongoose.model('Notification', notificationSchema);

export default NotificationModel;