import StudentModel from "../models/Students.js";
import UniversityModel from "../models/University.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import config from "../utils/config.js";

/**
 * @function studentSignup
 * @description Handles student registration by validating input, hashing the password, and generating a JWT token.
 *
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body containing student signup info
 * @param {string} req.body.name - Student's full name
 * @param {string} req.body.email - Student's email address
 * @param {string} req.body.password - Student's plain text password
 * @param {string} req.body.universityId - ID of the university the student belongs to
 * @param {Object} res - Express response object
 *
 * @returns {Object} JSON response containing a success message, student data, and JWT token
 */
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

/**
 * @function studentLogin
 * @description Authenticates a student using email and password, returning a JWT on success.
 *
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body with login credentials
 * @param {string} req.body.email - Student's email
 * @param {string} req.body.password - Student's password
 * @param {Object} res - Express response object
 *
 * @returns {Object} JSON response with JWT token and student info or error message
 */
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
