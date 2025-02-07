import mongoose from "mongoose";

const UniversitySchema = new mongoose.Schema({
    name: {type: String, required: true},
    email: {type: String, required: true, unique: true },
    password: {type: String, default: null}, // null for the google user
    googleId: { type: String, unique: true, sparse: true } // Store Google ID
});

const UniversityModel = mongoose.model("universities", UniversitySchema);

export default UniversityModel