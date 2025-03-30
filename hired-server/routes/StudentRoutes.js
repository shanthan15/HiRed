import express from "express";
import { studentSignup, studentLogin } from "../controllers/studentController.js";


const router = express.Router();

// Student Signup
router.post("/student-signup", studentSignup);

// Student Login
router.post("/student-login", studentLogin);

export default router;