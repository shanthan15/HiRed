import mongoose from "mongoose";

const StudentSchema = new mongoose.Schema({
    name: {type: String, required: true},
    email: {type: String, required: true, unique: true},
    password: {type: String, default: null},
    googleid: {type: String, unique: true, sparse: true},
    university: { type: mongoose.Schema.Types.ObjectId, ref: 'universities' }
});

const StudentModel = mongoose.model("students", StudentSchema);

export default StudentModel;