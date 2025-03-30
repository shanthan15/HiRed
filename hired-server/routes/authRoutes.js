import express from "express";
import passport from "../config/passport.js";
import { googleAuthCallback } from "../controllers/gauthController.js"

const router = express.Router();

// Google Auth Routes
router.get("/auth/google", passport.authenticate("university", { scope: ["profile", "email"] }));
router.get("/student/auth/google", passport.authenticate("student", { scope: ["profile", "email"] }));

router.get("/auth/google/callback", passport.authenticate("university", { failureRedirect: "/" }), googleAuthCallback);
router.get("/student/auth/google/callback", passport.authenticate("student", { failureRedirect: "/" }), googleAuthCallback);

export default router;
