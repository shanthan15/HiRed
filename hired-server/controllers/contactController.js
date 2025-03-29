import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL,
        pass: process.env.PASSWORD
    }
});


const tag = "[contactController]";

const contactController = async (req, res) => {
    try {
        const { name, email, message } = req.body;
        if (!name || !email || !message) {
            return res.status(400).json({ message: "All fields are required" });
        }
        let subject;
        if (req.body.formType === 'recruiter') {
            subject = 'Recruiter Contact Form Submission';
        } else {
            subject = 'Student Contact Form Submission';
        }
        console.log(tag,' email: ', process.env.EMAIL);
        console.log(tag,' pass: ', process.env.PASSWORD);
        const mailOptions = {
            from: process.env.EMAIL,
            to: process.env.EMAIL,
            subject: subject,
            text: `Name: ${name}\nEmail: ${email}\nMessage: ${message}`
        };
        await transporter.sendMail(mailOptions);
        res.status(200).json({ message: "Message sent successfully" });
    } catch (error) {
        console.error(tag, error.message);
        res.status(200).json({ message: "Message sent successfully" });       
    }
};


export { contactController };
