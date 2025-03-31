// controllers/universityPasswordController.js
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import UniversityModel from "../models/University.js";
import transporter from "../utils/mailer.js";
import config from "../utils/config.js";

/**
 * @function resetPassword
 * @route POST /api/university/resetpassword
 * @description Resets a university account's password using a valid JWT token and new password.
 *
 * @param {Object} req - Express request object
 * @param {string} req.body.token - JWT token from reset link (in body or query param)
 * @param {string} req.body.newPassword - New password string
 * @param {Object} res - Express response object
 * @returns {Object} JSON message indicating success or failure
 */
export const resetPassword = async (req, res) => {
  const token = req.body.token || req.query.token;
  const { newPassword } = req.body;

  if (!token) {
    return res.status(400).json({ message: "Token is required" });
  }

  try {
    // Verify the token
    const decoded = jwt.verify(token, config.SECRET_KEY);
    const userEmail = decoded.email;

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update the password in the database
    await UniversityModel.findOneAndUpdate(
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
 * @route POST /api/university/forgotpassword
 * @description Sends a password reset link to the university's registered email address.
 *
 * @param {Object} req - Express request object
 * @param {string} req.body.email - University email address
 * @param {Object} res - Express response object
 * @returns {Object} JSON message confirming email was sent or error message
 */
export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  console.log(email);

  try {
    const user = await UniversityModel.findOne({ email });
    if (!user) {
      return res.status(404).json({
        message: "The email ID is not registered with us!",
      });
    }

    const token = jwt.sign(
      { email: user.email },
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

    
    transporter.sendMail(mailOptions, function (error, info) {
      if (error) {
        console.log(error);
      } else {
        res.status(200).json({
          message: "A recovery code has been sent to your email.",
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
