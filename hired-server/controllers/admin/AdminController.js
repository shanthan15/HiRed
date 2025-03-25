import jwt from 'jsonwebtoken';
import AdminModel from '../../models/Admin.js';

const Login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const admin = await AdminModel.findOne({email});
        if (!admin) {
            console.log("User not found!");
            return res.status(401).json({ message: 'Invalid username or password' });
        }
  
        if (admin.password !== password) {
            console.log("Incorrect password!");
            return res.status(401).json({ message: 'Invalid username or password' });
        }

        const token = jwt.sign({ email }, 'secret_key', { expiresIn: '1h' });
        return res.status(200).json({ message: 'Login successful', token });
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export default { Login };
