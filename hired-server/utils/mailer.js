import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();


// logic to send email
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL,
    pass: process.env.PASSWORD,
  },
});

export default transporter;