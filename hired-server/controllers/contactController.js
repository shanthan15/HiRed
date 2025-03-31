import transporter from "../utils/mailer.js";
import dotenv from "dotenv";



const tag = "[contactController]";

/**
 * @function contactController
 * @description Handles contact form submissions from both students and recruiters.
 * Sends an email with the submitted details using the configured mail transporter.
 *
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body containing form data
 * @param {string} req.body.name - Name of the sender
 * @param {string} req.body.email - Email of the sender
 * @param {string} req.body.message - Message content from the sender
 * @param {string} [req.body.formType] - Optional form type: 'recruiter' or default 'student'
 *
 * @param {Object} res - Express response object
 *
 * @returns {Object} JSON response confirming email was sent, or error message
 */
const contactController = async (req, res) => {
    try {
        const { name, email, message } = req.body;
        if (!name || !email || !message) {
            return res.status(400).json({ message: "All fields are required" });
        }
        
        // Determine email subject based on form type
        let subject;
        if (req.body.formType === 'recruiter') {
            subject = 'Recruiter Contact Form Submission';
        } else {
            subject = 'Student Contact Form Submission';
        }

        // Mail options configuration
        const mailOptions = {
            from: process.env.EMAIL,
            to: process.env.EMAIL,
            subject: subject,
            text: `Name: ${name}\nEmail: ${email}\nMessage: ${message}`
        };
        
        // Send the email
        await transporter.sendMail(mailOptions);
        
        // Send success response
        res.status(200).json({ message: "Message sent successfully" });
    } catch (error) {
        console.error(tag, error.message);
        res.status(500).json({ message: error.message });
    }
};

export { contactController };
