import "./env.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/auth.js";
import listingRoutes from "./routes/listings.js";
import requestRoutes from "./routes/requests.js";
import communityRoutes from "./routes/community.js";
import uploadRoutes from "./routes/uploads.js";
import { errorHandler, notFound } from "./middleware/errors.js";

const app = express();
const origins = (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(",").map((origin) => origin.trim()).filter(Boolean);

app.disable("x-powered-by");
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: origins, credentials: false }));
app.use(express.json({ limit: "1mb" }));
app.use((req, res, next) => { req.body ||= {}; next(); });

app.get("/api/health", (req, res) => res.json({ status: "ok", service: "foodshare-api" }));
app.use("/api/auth", authRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api", communityRoutes);
app.use("/api/uploads", uploadRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;



