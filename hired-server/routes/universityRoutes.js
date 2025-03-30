import express from "express";
import { universitySignup, universityLogin } from "../controllers/universityController.js";


const router = express.Router();

// University Signup
router.post("/unversity-signup", universitySignup);

// University Login
router.post("/university-login", universityLogin);

export default router;