import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

// Middleware for authentication
export const verifyToken = (req, res, next) => {
  console.log("Headers received:", req.headers);

  let token = req.headers["authorization"];

  if (!token || !token.startsWith("Bearer ")) {
    return res.status(403).json({ message: "Access denied, no token provided" });
  }

  token = token.split(" ")[1];

  jwt.verify(token, process.env.SECRET_KEY, (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: "Invalid token" });
    }
    req.user = decoded;
    next();
  });
};