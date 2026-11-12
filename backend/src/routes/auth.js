const { Router } = require("express");
const rateLimit = require("express-rate-limit");
const { authenticate } = require("../middleware/auth.js");
const { getCurrentUser, login, logout, register } = require("../controllers/auth.controller.js");
const router = Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many sign-in attempts. Please try again later." },
});

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/logout", logout);
router.get("/me", authenticate, getCurrentUser);
module.exports = router;