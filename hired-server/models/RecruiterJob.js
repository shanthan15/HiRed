// models/RecruiterJob.js
import mongoose from "mongoose";

const RecruiterJobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, required: true },
  type: { type: String, required: true },
  skills: { type: String, required: true },
  description: { type: String, required: true },
  salary: { type: String, required: true },
  status: { type: String, required: true, default: "Active" },
  posted: { type: Date, default: Date.now },
  applicantCount: { type: Number, default: 0 },
  recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'recruiters', required: true },
  isUniversitySpecific: { type: Boolean, default: false },
  selectedUniversities: [{ type: mongoose.Schema.Types.ObjectId, ref: 'universities' }],
  applicants: [{
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Students', required: true },
    appliedAt: { type: Date, default: Date.now },
    resumePath: { type: String, required: true },
    status: { type: Number, default: 0 } // 0=Pending, 1=Approved, 2=Rejected
}]
});

const RecruiterJobModel = mongoose.model("recruiterJobs", RecruiterJobSchema);

export default RecruiterJobModel;