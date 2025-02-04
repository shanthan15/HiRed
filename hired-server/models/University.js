import mongoose from "mongoose";
import bcrypt from "bcrypt";

const UniversitySchema = new mongoose.Schema({
    name: {type: String, required: true},
    email: {type: String, required: true, unique: true },
    password: {type: String, default: null}, // null for the google user
    googleId: { type: String, unique: true, sparse: true } // Store Google ID
});

// // Middleware: Hash password before saving
// UniversitySchema.pre("save", async function (next) {
//     if (!this.isModified("password")) return next();

//     try {
//         const salt = await bcrypt.genSalt(10);
//         this.password = await bcrypt.hash(this.password, salt);
//         next();
//     } catch (err) {
//         next(err);
//     }
// });

const UniversityModel = mongoose.model("universities", UniversitySchema);

export default UniversityModel