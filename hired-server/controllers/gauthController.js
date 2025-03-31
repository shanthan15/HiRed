import jwt from "jsonwebtoken";
import config from "../utils/config.js";

/**
 * @function googleAuthCallback
 * @description Handles the callback after successful Google OAuth login. 
 * It generates a JWT token and redirects the user to the appropriate dashboard with the token as a query parameter.
 * 
 * @route GET /auth/google/callback or /auth/google/student/callback
 * @param {Object} req - Express request object, containing `req.user` set by Passport after Google authentication
 * @param {Object} res - Express response object used to redirect to frontend with token
 * 
 * @returns {void} Redirects user to student or recruiter dashboard with token
 */
export const googleAuthCallback = (req, res) => {

  // If authentication failed, user object won't be set
  if (!req.user) {
    return res.status(401).json({ message: "Google authentication failed" });
  }

  // Create JWT token valid for 1 hour
  const token = jwt.sign({ id: req.user._id, email: req.user.email }, config.SECRET_KEY, { expiresIn: "1h" });

  // Determine redirect based on route type (student or recruiter)
  const redirectUrl = req.path.includes("/student") ? `${config.FRONT_END_API_URL}/student-dashboard?token=${token}` :
    `${config.FRONT_END_API_URL}/dashboard?token=${token}`;

  res.redirect(redirectUrl);
};