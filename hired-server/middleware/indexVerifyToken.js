// middlewares/indexVerifyToken.js
import jwt from 'jsonwebtoken';
import config from "../utils/config.js";

const verifyToken = (req, res, next) => {
    console.log("Headers received:", req.headers); // Debugging

    let token = req.headers["authorization"];

    console.log("Extracted Token:", token); // Debugging

    if (!token?.startsWith("Bearer ")) {
        return res.status(403).json({ message: "Access denied, no token provided" });
    }

    token = token.split(" ")[1]; // Extract token after "Bearer "

    jwt.verify(token, config.SECRET_KEY, (err, decoded) => {
        if (err) {
            return res.status(401).json({ message: "Invalid token" });
        }
        req.user = decoded;
        next();
    });
};

export default verifyToken;