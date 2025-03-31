import nodemailer from "nodemailer";
import config from "../utils/config.js";

const transporter = nodemailer.createTransport({
    service: config.SERVICE,
    auth: {
        user: config.EMAIL,
        pass: config.PASSWORD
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
        console.log(tag,' email: ', config.EMAIL);
        console.log(tag,' pass: ', config.PASSWORD);
        let mailOptions = {
            from: config.EMAIL,
            to: config.EMAIL,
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
