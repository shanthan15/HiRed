import express from "express";
import { universitySignup, universityLogin } from "../controllers/universityLoginSignupController.js";

const router = express.Router();

// University Signup
router.post("/university-signup", universitySignup);

// University Login
router.post("/university-login", universityLogin);

export default router;