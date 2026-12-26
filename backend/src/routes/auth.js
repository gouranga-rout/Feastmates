import { Router } from "express";
import jwt from "jsonwebtoken";

const router = Router();

router.post("/login", (req, res) => {
  const { username, password } = req.body || {};
  if (username !== process.env.ADMIN_USERNAME || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ message: "Incorrect username or password" });
  }
  const token = jwt.sign({ role: "admin", username }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.json({ token, username });
});

export default router;
