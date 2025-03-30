// controllers/universityPasswordController.js
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import UniversityModel from "../models/University.js";
import transporter from "../utils/mailer.js";
import dotenv from "dotenv";

dotenv.config();

const FRONT_END_APP_URI = process.env.REACT_APP_FRONT_END_API_URL;

// Reset password for university
export const resetPassword = async (req, res) => {
  const token = req.body.token || req.query.token;
  const { newPassword } = req.body;

  if (!token) {
    return res.status(400).json({ message: "Token is required" });
  }

  try {
    // Verify the token
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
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

// Forgot password (send reset email)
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
      process.env.SECRET_KEY,
      { expiresIn: "15m" }
    );

    // Sending an email with the reset password link
    const mailOptions = {
      from: process.env.EMAIL,
      to: email,
      subject: "Link for password reset",
      text: `You can reset the password at ${FRONT_END_APP_URI}/resetpassword?token=${token}`,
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
