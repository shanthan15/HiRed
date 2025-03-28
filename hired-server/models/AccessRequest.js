// models/AccessRequest.js
import mongoose from "mongoose";

const accessRequestSchema = new mongoose.Schema({
  recruiter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Recruiter',
    required: true
  },
  university: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'universities',
    required: true
  },
  status: {
    type: Number,
    enum: [0, 1], // 0 = pending, 1 = approved
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('AccessRequest', accessRequestSchema);