import jwt from "jsonwebtoken";

export const googleAuthCallback = (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: "Google authentication failed" });
  }

  const token = jwt.sign({ id: req.user._id, email: req.user.email }, process.env.SECRET_KEY, { expiresIn: "1h" });

  const redirectUrl = req.path.includes("/student") ? `${process.env.REACT_APP_FRONT_END_API_URL}/student-dashboard?token=${token}` :
    `${process.env.REACT_APP_FRONT_END_API_URL}/dashboard?token=${token}`;

  res.redirect(redirectUrl);
};