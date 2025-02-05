import mongoose, { mongo } from "mongoose";

const StudentSchema = new mongoose.Schema({
    name: {type: String, required: true},
    email: {type: String, required: true, unique: true},
    password: {type: String, default: null},
    googleid: {type: String, unique: true, sparse: true}
});

const StudentModel = mongooose.model("students", StudentSchema);

export default StudentModel;