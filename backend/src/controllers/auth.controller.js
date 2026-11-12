const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models/User.js");
const { publicUser } = require("../middleware/auth.js");
const AUTH_COOKIE = "foodshare_token";
const authCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.COOKIE_SECURE === "true" || process.env.NODE_ENV === "production",
  sameSite: process.env.COOKIE_SAME_SITE || "lax",
  path: "/",
  maxAge: Number(process.env.JWT_COOKIE_MAX_AGE_MS) || 7 * 24 * 60 * 60 * 1000,
});
const setAuthCookie = (res, token) => res.cookie(AUTH_COOKIE, token, authCookieOptions());
const clearAuthCookie = (res) => {
  const { maxAge, ...options } = authCookieOptions();
  return res.clearCookie(AUTH_COOKIE, options);
};

const issueToken = (user) =>
  jwt.sign({ sub: user._id.toString() },
 process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

async function register(req, res) {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const role = req.body.role;
    if (!name || !email || !password) return res.status(400).json({ message: "Name, email, and password are required." });
    if (name.length > 80) return res.status(400).json({ message: "Name must be 80 characters or fewer." });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: "Enter a valid email address." });
    if (password.length < 8) return res.status(400).json({ message: "Use a password with at least 8 characters." });
    if (!["provider", "receiver"].includes(role)) return res.status(400).json({ message: "Choose provider or receiver for your account." });
    if (await User.exists({ email })) return res.status(409).json({ message: "An account with that email already exists." });
    const passwordHash = await bcrypt.hash(password, 12);
  
    const user = await User.create({ name, email, passwordHash, role });
    const token = issueToken(user);
    setAuthCookie(res, token);
    return res.status(201).json({ token, user: publicUser(user) });

  } catch (error) {
    console.error(error);
    const status = error.status || (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
    return res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : error.message });
  }
}

async function login(req, res) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ message: "Email or password is incorrect." });
    const token = issueToken(user);
    setAuthCookie(res, token);
    return res.json({ token, user: publicUser(user) });

  } catch (error) {
    console.error(error);
    const status = error.status || (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
    return res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : error.message });
  }
}

function getCurrentUser(req, res) {
  return res.json({ user: publicUser(req.user) });
}

function logout(req, res) {
  clearAuthCookie(res);
  return res.json({ message: "Signed out successfully." });
}

module.exports = { register, login, logout, getCurrentUser };
