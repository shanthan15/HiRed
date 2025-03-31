import UniversityModel from "../models/University.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import config from "../utils/config.js";

/**
 * @function universitySignup
 * @route POST /api/university/signup
 * @description Handles the signup logic for a university. Validates email uniqueness, hashes the password, and returns a JWT token.
 *
 * @param {Object} req - Express request object
 * @param {string} req.body.name - University name
 * @param {string} req.body.email - University email
 * @param {string} req.body.password - Raw password string
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with token and university info or an error
 */
export const universitySignup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (await UniversityModel.findOne({ email })) {
      return res.status(400).json({ message: "Email already registered!" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const university = new UniversityModel({ name, email, password: hashedPassword });

    await university.save();
    const token = jwt.sign({ id: university._id, email: university.email }, config.SECRET_KEY, { expiresIn: "1h" });

    res.json({ message: "University registered successfully!", university, token });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error signing up", error: error.message });
  }
};

/**
 * @function universityLogin
 * @route POST /api/university/login
 * @description Handles the login logic for a university. Validates credentials and returns a JWT token on success.
 *
 * @param {Object} req - Express request object
 * @param {string} req.body.email - University email
 * @param {string} req.body.password - Raw password string
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with token and university info or an error
 */
export const universityLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const university = await UniversityModel.findOne({ email });

    if (!university) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, university.password);
    if (!isMatch) return res.status(401).json({ message: "Incorrect password" });

    const token = jwt.sign({ id: university._id, email: university.email }, config.SECRET_KEY, { expiresIn: "1h" });

    res.json({ message: "Login successful", token, university });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};