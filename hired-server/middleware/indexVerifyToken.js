// middlewares/indexVerifyToken.js
import jwt from 'jsonwebtoken';
import config from "../utils/config.js";

const verifyToken = (req, res, next) => {

    let token = req.headers["authorization"];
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