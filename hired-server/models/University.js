import mongoose from "mongoose";

const UniversitySchema = new mongoose.Schema({
    name: {type: String, required: true},
    email: {type: String, required: true, unique: true },
    password: {type: String, required: true},
});

const UniversityModel = mongoose.model("universities", UniversitySchema);

export default UniversityModel