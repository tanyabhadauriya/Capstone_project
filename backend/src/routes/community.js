import { Router } from "express";
import mongoose from "mongoose";
import { User } from "../models/User.js";
import { Listing } from "../models/Listing.js";
import { FoodRequest } from "../models/FoodRequest.js";
import { Message } from "../models/Message.js";
import { authenticate, authorize, publicUser } from "../middleware/auth.js";
import { httpError } from "../middleware/errors.js";

const router = Router();

router.get("/stats", async (req, res) => {
  const [listings, completedRequests, providers, receivers, redistributed] = await Promise.all([
    Listing.countDocuments({ status: { $ne: "removed" } }),
    FoodRequest.countDocuments({ status: "completed" }),
    User.countDocuments({ role: "provider" }),
    User.countDocuments({ role: "receiver" }),
    FoodRequest.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: null, total: { $sum: "$quantity" } } },
    ]),
  ]);
  return res.json({ listings, completedRequests, providers, receivers, foodRedistributed: redistributed[0]?.total || 0 });
});

router.get("/messages", authenticate, async (req, res) => {
  const messages = await Message.find({ $or: [{ toUser: req.user._id }, { toRole: req.user.role }] }).sort({ createdAt: -1 });
  return res.json({ messages });
});

router.patch("/messages/:id/read", authenticate, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(404, "Message not found.");
  const message = await Message.findOneAndUpdate(
    { _id: req.params.id, $or: [{ toUser: req.user._id }, { toRole: req.user.role }] },
    { $set: { read: true } },
    { new: true },
  );
  if (!message) throw httpError(404, "Message not found.");
  return res.json({ message });
});

router.get("/admin/overview", authenticate, authorize("admin"), async (req, res) => {
  const [users, listings, requests, userCount, listingCount, requestCount] = await Promise.all([
    User.find().sort({ createdAt: -1 }).limit(250),
    Listing.find().populate("provider", "name email role").sort({ createdAt: -1 }).limit(250),
    FoodRequest.find().populate([
      { path: "receiver", select: "name email role" },
      { path: "listing", populate: { path: "provider", select: "name email role" } },
    ]).sort({ createdAt: -1 }).limit(250),
    User.countDocuments(),
    Listing.countDocuments(),
    FoodRequest.countDocuments(),
  ]);
  return res.json({
    stats: { listings: listingCount, requests: requestCount, users: userCount },
    users: users.map(publicUser),
    listings,
    requests,
  });
});

export default router;
