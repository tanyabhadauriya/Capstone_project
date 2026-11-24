require("./env.js");
const { ensureRuntime } = require("./runtime.js");
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const authRoutes = require("./routes/auth.js");
const listingRoutes = require("./routes/listings.js");
const requestRoutes = require("./routes/requests.js");
const communityRoutes = require("./routes/community.js");
const uploadRoutes = require("./routes/uploads.js");
const app = express();
const origins = (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(",").map((origin) => origin.trim()).filter(Boolean);

app.disable("x-powered-by");
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: origins, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));
app.use((req, res, next) => { req.body ||= {}; next(); });
app.use((req, res, next) => {
  ensureRuntime().then(() => next()).catch(next);
});

app.get("/api/health", (req, res) => res.json({ status: "ok", service: "foodshare-api" }));
app.use("/api/auth", authRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api", communityRoutes);
app.use("/api/uploads", uploadRoutes);
app.use((req, res) => res.status(404).json({ message: "API route not found." }));

module.exports = app;
