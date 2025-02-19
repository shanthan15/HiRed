import mongoose from "mongoose";

const StudentSchema = new mongoose.Schema({
    name: {type: String, required: true},
    email: {type: String, required: true, unique: true},
    password: {type: String, default: null},
    googleid: {type: String, unique: true, sparse: true},
    university: { type: mongoose.Schema.Types.ObjectId, ref: 'universities' }
});

console.log("StudentSchema definition:", StudentSchema);  // Add this line

const StudentModel = mongoose.model("students", StudentSchema);

export default StudentModel;