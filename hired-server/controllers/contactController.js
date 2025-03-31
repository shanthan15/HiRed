// Import the configured transporter for sending emails
import transporter from "../utils/mailer.js";
// Import dotenv to use environment variables from .env file
import dotenv from "dotenv";

// Tag used for logging purposes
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
        // Extracting required fields from the request body
        const { name, email, message } = req.body;

        // Validate if all required fields are provided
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
            from: process.env.EMAIL, // Sender email address
            to: process.env.EMAIL,   // Receiver email address (same as sender here)
            subject: subject,        // Subject based on form type
            text: `Name: ${name}\nEmail: ${email}\nMessage: ${message}` // Email body
        };
        
        // Send the email
        await transporter.sendMail(mailOptions);
        
        // Send success response
        res.status(200).json({ message: "Message sent successfully" });
    } catch (error) {
        // Log the error and respond with a 500 Internal Server Error
        console.error(tag, error.message);
        res.status(500).json({ message: error.message });
    }
};

// Export the contactController for use in routes
export { contactController };
