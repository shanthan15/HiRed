import mongoose from "mongoose";

const JobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  skills: { type: String, required: true },
  description: { type: String, required: true },
  location: { type: String, required: true },
  salary: { type: String, required: true },
  university: { type: mongoose.Schema.Types.ObjectId, ref: 'universities', required: false }
});

const JobModel = mongoose.model("jobs", JobSchema);

export default JobModel;