import jwt from "jsonwebtoken";
import config from "../utils/config.js";

// Middleware for authentication
export const verifyToken = (req, res, next) => {
  console.log("Headers received:", req.headers);

  let token = req.headers["authorization"];

  if (!token?.startsWith("Bearer ")) {
    return res.status(403).json({ message: "Access denied, no token provided" });
  }

  token = token.split(" ")[1];

  jwt.verify(token, config.SECRET_KEY, (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: "Invalid token" });
    }
    req.user = decoded;
    next();
  });
};