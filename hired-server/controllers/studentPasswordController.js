// controllers/studentPasswordController.js
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import StudentModel from "../models/Students.js";
import transporter from "../utils/mailer.js";
import config from "../utils/config.js";

const validatePassword = (password) => {
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};

// Reset password for student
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

// Forgot password (send reset email)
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
      subject: "OTP for password reset",
      text: `You can reset the password at ${config.REACT_APP_FRONT_END_API_URL}/reset-password?token=${token}`,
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
