import mongoose from "mongoose";

const JobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  skills: { type: String, required: true },
  description: { type: String, required: true },
  location: { type: String, required: true }
});

const JobModel = mongoose.model("jobs", JobSchema);

export default JobModel;