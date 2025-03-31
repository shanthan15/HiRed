// middleware/verifyUniversityToken.js
import jwt from 'jsonwebtoken';
import University from '../models/University.js';
import config from "../utils/config.js";

const verifyUniversityToken = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'Access denied. No token provided.' });
    }
    
    // Verify token using the same secret as used during sign-in
    const decoded = jwt.verify(token, config.SECRET_KEY);
    
    // Instead of checking for universityId, verify the role is 'university'
    if (decoded.role !== 'university') {
      return res.status(403).json({ message: 'Access denied. Not a university account.' });
    }
    
    // Look up the university using the email in the token
    const university = await University.findOne({ email: decoded.email });
    if (!university) {
      return res.status(404).json({ message: 'University not found.' });
    }
    
    // Attach university info to the request object
    req.user = {
      id: decoded.id,
      universityId: university._id, // now we retrieve the ID from DB
      name: university.name
    };
    
    next();
  } catch (error) {
    console.error('Token verification error:', error);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token.' });
    } else if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired.' });
    }
    return res.status(500).json({ message: 'Server error.' });
  }
};

export default verifyUniversityToken;
