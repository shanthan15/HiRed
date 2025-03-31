// Import the configured transporter for sending emails
import transporter from "../utils/mailer.js";
// Import dotenv to use environment variables from .env file
import dotenv from "dotenv";

// Tag used for logging purposes
const tag = "[contactController]";

// Async function to handle contact form submissions
const contactController = async (req, res) => {
    try {
        // Extracting required fields from the request body
        const { name, email, message } = req.body;

        // Validate if all required fields are provided
        if (!name || !email || !message) {
            return res.status(400).json({ message: "All fields are required" });
        }

        // Determine the email subject based on the type of form
        let subject;
        if (req.body.formType === 'recruiter') {
            subject = 'Recruiter Contact Form Submission';
        } else {
            subject = 'Student Contact Form Submission';
        }

        // Create the email options for nodemailer
        const mailOptions = {
            from: process.env.EMAIL, // Sender email address
            to: process.env.EMAIL,   // Receiver email address (same as sender here)
            subject: subject,        // Subject based on form type
            text: `Name: ${name}\nEmail: ${email}\nMessage: ${message}` // Email body
        };

        // Send the email using the transporter
        await transporter.sendMail(mailOptions);

        // Respond with success message
        res.status(200).json({ message: "Message sent successfully" });
    } catch (error) {
        // Log the error and respond with a 500 Internal Server Error
        console.error(tag, error.message);
        res.status(500).json({ message: error.message });
    }
};

// Export the contactController for use in routes
export { contactController };
