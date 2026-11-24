require("./env.js");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { User } = require("./models/User.js");

let runtimePromise;

function checkConfig() {
  const missing = ["MONGODB_URI", "JWT_SECRET"].filter((key) => !process.env[key]?.trim());
  if (missing.length) throw new Error(`Missing ${missing.join(" and ")}. Set them in the deployment environment.`);
  if (process.env.JWT_SECRET.length < 32) throw new Error("JWT_SECRET must be at least 32 characters.");
}

async function ensureAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  if (!email && !password) return;
  if (!email || !password) throw new Error("Set both ADMIN_EMAIL and ADMIN_PASSWORD, or leave both blank.");
  if (password.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters.");

  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== "admin") throw new Error("ADMIN_EMAIL is already registered as a non-admin account.");
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({ name: process.env.ADMIN_NAME?.trim() || "FoodShare Admin", email, passwordHash, role: "admin" });
  console.log(`Created FoodShare admin account: ${email}`);
}

function ensureRuntime() {
  if (!runtimePromise) {
    runtimePromise = (async () => {
      checkConfig();
      if (mongoose.connection.readyState !== 1) {
        await mongoose.connect(process.env.MONGODB_URI, { maxPoolSize: 5 });
      }
      await ensureAdmin();
    })().catch((error) => {
      runtimePromise = undefined;
      throw error;
    });
  }
  return runtimePromise;
}

module.exports = { ensureRuntime };
