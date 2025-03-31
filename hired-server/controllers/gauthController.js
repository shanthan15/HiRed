import jwt from "jsonwebtoken";
import config from "../utils/config.js";

export const googleAuthCallback = (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: "Google authentication failed" });
  }

  const token = jwt.sign({ id: req.user._id, email: req.user.email }, config.SECRET_KEY, { expiresIn: "1h" });

  const redirectUrl = req.path.includes("/student") ? `${config.REACT_APP_FRONT_END_API_URL}/student-dashboard?token=${token}` :
    `${config.REACT_APP_FRONT_END_API_URL}/dashboard?token=${token}`;

  res.redirect(redirectUrl);
};