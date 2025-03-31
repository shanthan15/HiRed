import jwt from 'jsonwebtoken';
import AdminModel from '../../models/Admin.js';

/**
 * @function Login
 * @description Handles login functionality for admin users.
 * 
 * This function checks if the admin exists with the given email and validates the password.
 * If successful, it generates a JWT token and returns it in the response.
 * Otherwise, it returns appropriate error messages with HTTP status codes.
 *
 * @param {Object} req - Express request object
 * @param {Object} req.body - Contains login credentials (email, password)
 * @param {string} req.body.email - Admin email address
 * @param {string} req.body.password - Admin password
 * 
 * @param {Object} res - Express response object
 * 
 * @returns {Object} JSON response with a success message and token if login is successful,
 *                   or an error message with appropriate HTTP status code if login fails.
 */

const Login = async (req, res) => {
    const { email, password } = req.body;

    try {
        // Find admin by email
        const admin = await AdminModel.findOne({email});
        if (!admin) {
            console.log("User not found!");
            return res.status(401).json({ message: 'Invalid username or password' });
        }
        
        // Compare passwords (Note: Passwords should be hashed in production)        
        if (admin.password !== password) {
            console.log("Incorrect password!");
            return res.status(401).json({ message: 'Invalid username or password' });
        }

        // Generate JWT token with 1 hour expiration
        const token = jwt.sign({ email }, 'secret_key', { expiresIn: '1h' });                
        
        // Send success response
        return res.status(200).json({ message: 'Login successful', token });
    } catch (error) {
        // Handle unexpected errors
        console.error('Login error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export default { Login };
