import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import { User } from "../models/User.js";
import { authenticate, publicUser } from "../middleware/auth.js";
import { httpError } from "../middleware/errors.js";

const router = Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many sign-in attempts. Please try again later." },
});
const issueToken = (user) =>
  jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

router.post("/register", authLimiter, async (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "")
    .trim()
    .toLowerCase();
  const password = String(req.body.password || "");
  const role = req.body.role;
  if (!name || !email || !password)
    throw httpError(400, "Name, email, and password are required.");
  if (name.length > 80)
    throw httpError(400, "Name must be 80 characters or fewer.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw httpError(400, "Enter a valid email address.");
  if (password.length < 8)
    throw httpError(400, "Use a password with at least 8 characters.");
  if (!["provider", "receiver"].includes(role))
    throw httpError(400, "Choose provider or receiver for your account.");
  if (await User.exists({ email }))
    throw httpError(409, "An account with that email already exists.");
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash, role });
  return res
    .status(201)
    .json({ token: issueToken(user), user: publicUser(user) });
});

router.post("/login", authLimiter, async (req, res) => {
  const email = String(req.body.email || "")
    .trim()
    .toLowerCase();
  const password = String(req.body.password || "");
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    throw httpError(401, "Email or password is incorrect.");
  return res.json({ token: issueToken(user), user: publicUser(user) });
});

router.get("/me", authenticate, (req, res) =>
  res.json({ user: publicUser(req.user) }),
);
export default router;
