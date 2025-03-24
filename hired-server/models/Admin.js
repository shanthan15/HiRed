import mongoose from "mongoose";

const Adminschema = new mongoose.Schema({
    email: {type: String, required: true, unique: true},
    password: {type: String, required: true },
});

const AdminModel = mongoose.model("admin", Adminschema);

export default AdminModel