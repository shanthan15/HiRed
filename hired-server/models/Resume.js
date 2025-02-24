import mongoose from "mongoose";

const ResumeSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'students', required: true },
  // Fields for parsed/created resume information
  personalInfo: {
    fullName: String,
    email: String,
    phone: String,
    location: String
  },
  education: [{
    institution: String,
    degree: String,
    field: String,
    graduationYear: Number,
    gpa: Number
  }],
  experience: [{
    company: String,
    position: String,
    startDate: Date,
    endDate: Date,
    description: String
  }],
  skills: [String],
  // Store the original file information if uploaded
  originalResume: {
    fileName: String,
    fileUrl: String,
    uploadDate: Date
  },
  // Flag to identify if this is an uploaded or created resume
  isUploaded: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const ResumeModel = mongoose.model("resumes", ResumeSchema);
export default ResumeModel;