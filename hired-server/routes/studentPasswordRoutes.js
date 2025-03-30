// routes/studentPasswordRoutes.js
import express from "express";
import { resetPassword, forgotPassword } from "../controllers/studentPasswordController.js";

const router = express.Router();

// Route for student to reset password
router.post("/reset-password", resetPassword);

// Route for student to initiate forgot password
router.post("/forget-password", forgotPassword);

export default router;
