const mongoose = require("mongoose");
const { User } = require("../models/User.js");
const { Listing } = require("../models/Listing.js");
const { FoodRequest } = require("../models/FoodRequest.js");
const { Message } = require("../models/Message.js");
const messageRecipientFilter = (user) => ({
  $and: [
    { $or: [{ toUser: user._id }, { toUser: null, toRole: user.role }] },
    { deletedBy: { $ne: user._id } },
  ],
});
const { publicUser } = require("../middleware/auth.js");
async function getStats(req, res) {
  try {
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

  } catch (error) {
    console.error(error);
    const status = error.status || (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
    return res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : error.message });
  }
}

async function getMessages(req, res) {
  try {
    const messages = await Message.find(messageRecipientFilter(req.user)).sort({ createdAt: -1 });
    return res.json({ messages });

  } catch (error) {
    console.error(error);
    const status = error.status || (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
    return res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : error.message });
  }
}

async function markMessageRead(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Message not found." });
    const message = await Message.findOneAndUpdate(
      { _id: req.params.id, ...messageRecipientFilter(req.user) },
      { $set: { read: true } },
      { new: true },
    );
    if (!message) return res.status(404).json({ message: "Message not found." });
    return res.json({ message });

  } catch (error) {
    console.error(error);
    const status = error.status || (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
    return res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : error.message });
  }
}

async function deleteMessage(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Message not found." });
    const message = await Message.findOneAndUpdate(
      { _id: req.params.id, ...messageRecipientFilter(req.user) },
      { $addToSet: { deletedBy: req.user._id } },
      { new: true },
    );
    if (!message) return res.status(404).json({ message: "Message not found." });
    return res.json({ message: "Message deleted." });
  } catch (error) {
    console.error(error);
    const status = error.status || (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
    return res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : error.message });
  }
}

async function getAdminOverview(req, res) {
  try {
    const [users, listings, requests, userCount, listingCount, requestCount] = await Promise.all([
      User.find().sort({ createdAt: -1 }).limit(250),
      Listing.find().populate("provider", "name email role").sort({ createdAt: -1 }).limit(250),
      FoodRequest.find().populate([
        { path: "receiver", select: "name email role" },
        { path: "listing", populate: { path: "provider", select: "name email role" } },
      ]).sort({ createdAt: -1 }).limit(250),
      User.countDocuments(), Listing.countDocuments(), FoodRequest.countDocuments(),
    ]);
    return res.json({ stats: { listings: listingCount, requests: requestCount, users: userCount }, users: users.map(publicUser), listings, requests });

  } catch (error) {
    console.error(error);
    const status = error.status || (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
    return res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : error.message });
  }
}

module.exports = { getStats, getMessages, markMessageRead, deleteMessage, getAdminOverview };
