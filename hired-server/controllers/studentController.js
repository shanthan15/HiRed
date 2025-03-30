import StudentModel from "../models/Students.js";
import UniversityModel from "../models/University.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import config from "../utils/config.js";

// Student Signup
export const studentSignup = async (req, res) => {
  try {
    const { name, email, password, universityId } = req.body;

    const university = await UniversityModel.findById(universityId);
    if (!university) return res.status(400).json({ message: "University not found!" });

    if (await StudentModel.findOne({ email })) {
      return res.status(400).json({ message: "Email already registered!" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const student = new StudentModel({ name, email, password: hashedPassword, university: university._id });

    await student.save();
    const token = jwt.sign({ id: student._id, email: student.email }, config.SECRET_KEY, { expiresIn: "1h" });

    res.json({ message: "Student registered successfully!", student, token });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error signing up", error: error.message });
  }
};

// Student Login
export const studentLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const student = await StudentModel.findOne({ email });

    if (!student) return res.status(404).json({ message: "User not found!" });

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) return res.status(401).json({ message: "Incorrect password" });

    const token = jwt.sign({ id: student._id, email: student.email }, config.SECRET_KEY, { expiresIn: "1h" });

    res.json({ message: "Login successful", token, student });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
