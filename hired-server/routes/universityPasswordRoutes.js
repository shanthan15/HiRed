// routes/universityPasswordRoutes.js
import express from "express";
import { resetPassword, forgotPassword } from "../controllers/universityPasswordController.js";

const router = express.Router();

// Route for university to reset password
router.post("/reset-password", resetPassword);

// Route for university to initiate forgot password
router.post("/forget-password", forgotPassword);

export default router;
