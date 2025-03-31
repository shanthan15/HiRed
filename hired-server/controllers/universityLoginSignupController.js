import UniversityModel from "../models/University.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import config from "../utils/config.js";

// University Signup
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

// University Login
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