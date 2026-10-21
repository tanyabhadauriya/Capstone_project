require("express-async-errors");
require("./env.js");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const app = require("./app.js");
const { User } = require("./models/User.js");
function checkConfig() {
  const missing = ["MONGODB_URI", "JWT_SECRET"].filter((key) => !process.env[key]?.trim());
  if (missing.length) throw new Error(`Missing ${missing.join(" and ")}. Copy .env.example to .env and fill in the required values.`);
  if (process.env.JWT_SECRET.length < 32) throw new Error("JWT_SECRET must be at least 32 characters. Generate a random secret and keep it private.");
}

async function ensureAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  if (!email && !password) return;
  if (!email || !password) throw new Error("Set both ADMIN_EMAIL and ADMIN_PASSWORD, or leave both blank to skip admin setup.");
  if (password.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters.");
  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== "admin") throw new Error("ADMIN_EMAIL is already registered as a non-admin account. Choose another admin email.");
    return;
  }
  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({ name: process.env.ADMIN_NAME?.trim() || "FoodShare Admin", email, passwordHash, role: "admin" });
  console.log(`Created FoodShare admin account: ${email}`);
}

async function start() {
  checkConfig();
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB.");
  await ensureAdmin();
  const port = Number(process.env.PORT) || 4000;
  app.listen(port, () => console.log(`FoodShare API listening on http://localhost:${port}`));
}

start().catch((error) => {
  console.error(`FoodShare API could not start: ${error.message}`);
  process.exitCode = 1;
});
