// controllers/studentPasswordController.js
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import StudentModel from "../models/Students.js";
import transporter from "../utils/mailer.js";
import config from "../utils/config.js";

/**
 * @function validatePassword
 * @description Validates password strength (minimum 8 characters, includes a number and special character).
 * @param {string} password - Password string to validate
 * @returns {boolean} True if valid, false otherwise
 */
const validatePassword = (password) => {
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};

/**
 * @function resetPassword
 * @description Resets the student's password after verifying the JWT token.
 *
 * @param {Object} req - Express request object
 * @param {string} req.body.token - JWT token from email
 * @param {string} req.body.newPassword - New password to be set
 * @param {Object} res - Express response object
 * @returns {Object} JSON response indicating success or failure
 */
export const resetPassword = async (req, res) => {
  const token = req.body.token || req.query.token;
  const { newPassword } = req.body;

  if (!token) {
    return res.status(400).json({ message: "Token is required" });
  }

  // Validate new password
  if (!newPassword || !validatePassword(newPassword)) {
    return res.status(400).json({
      message: "Password must be at least 8 characters long, contain one number, and one special character.",
    });
  }

  try {
    // Verify the token
    const decoded = jwt.verify(token, config.SECRET_KEY);
    const userEmail = decoded.email;

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update the password in the database
    await StudentModel.findOneAndUpdate(
      { email: userEmail },
      { password: hashedPassword }
    );

    res.json({ message: "Password has been reset successfully!" });
  } catch (error) {
    console.error("Error resetting password:", error);
    res.status(400).json({ message: "Invalid or expired token" });
  }
};

/**
 * @function forgotPassword
 * @description Sends a password reset email with a time-limited JWT token.
 *
 * @param {Object} req - Express request object
 * @param {string} req.body.email - Email of the student requesting password reset
 * @param {Object} res - Express response object
 * @returns {Object} JSON message confirming email dispatch or error
 */
export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const student = await StudentModel.findOne({ email });
    if (!student) {
      return res.status(404).json({
        message: "The email ID is not registered with us!",
      });
    }

    const token = jwt.sign(
      { email: student.email },
      config.SECRET_KEY,
      { expiresIn: "15m" }
    );


    // Sending an email with the reset password link
    let mailOptions = {
      from: config.EMAIL,
      to: email,
      subject: "Link for password reset",
      text: `You can reset the password at ${config.FRONT_END_API_URL}/resetpassword?token=${token}`,
    };

    transporter.sendMail(mailOptions, function(error, info) {
      if (error) {
        console.log(error);
      } else {
        res.status(200).json({
          message: "A recovery email has been sent to your email.",
        });
      }
    });
  } catch (error) {
    console.log("Error in password:", error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
