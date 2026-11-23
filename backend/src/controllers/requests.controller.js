const mongoose = require("mongoose");
const { FoodRequest } = require("../models/FoodRequest.js");
const { Listing } = require("../models/Listing.js");
const { Message } = require("../models/Message.js");
const { canChangeRequestStatus } = require("../lib/requestPermissions.js");
const { applyRequestStatus, sendRequestStatusMessage } = require("../services/requestWorkflow.js");
const requestPopulate = [
  { path: "receiver", select: "name email role" },
  { path: "listing", populate: { path: "provider", select: "name" } },
];

async function getRequests(req, res) {
  try {
    const filter = {
      $or: [
        { deletedBy: { $ne: req.user._id } },
        { status: { $in: ["pending", "accepted", "collected"] } },
      ],
    };
    if (req.user.role === "receiver") filter.receiver = req.user._id;
    if (req.user.role === "provider") {
      const ownedListings = await Listing.find({ provider: req.user._id }).distinct("_id");
      filter.listing = { $in: ownedListings };
    }
    const requests = await FoodRequest.find(filter).populate(requestPopulate).sort({ createdAt: -1 });
    return res.json({ requests });

  } catch (error) {
    console.error(error);
    const status = error.status || (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
    return res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : error.message });
  }
}

async function createRequest(req, res) {
  try {
    const { listingId, pickupTime } = req.body;
    if (!mongoose.isValidObjectId(listingId)) return res.status(404).json({ message: "Food listing not found." });
    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) return res.status(400).json({ message: "Enter a positive whole-number quantity." });
    const pickup = new Date(pickupTime);
    if (!pickupTime || Number.isNaN(pickup.getTime()) || pickup <= new Date()) return res.status(400).json({ message: "Choose a pickup time in the future." });
    const listing = await Listing.findById(listingId).populate("provider", "name");
    if (!listing || listing.status !== "available" || listing.availableUntil <= new Date() || listing.availableQuantity < quantity) {
      return res.status(409).json({ message: "This listing is no longer available in that quantity." });
    }
    if (listing.provider._id.equals(req.user._id)) return res.status(400).json({ message: "You cannot request food from your own listing." });
    const activeRequest = await FoodRequest.exists({ listing: listing._id, receiver: req.user._id, status: { $in: ["pending", "accepted", "collected"] } });
    if (activeRequest) return res.status(409).json({ message: "You already have an active request for this listing." });
    const request = await FoodRequest.create({
      listing: listing._id, receiver: req.user._id, quantity, pickupTime: pickup,
      note: String(req.body.note || "").trim().slice(0, 600),
    });
    await Message.create({
      toUser: listing.provider._id,
      title: "New food request",
      body: `${req.user.name} requested ${quantity} ${listing.unit || "portions"} of ${listing.name}.`,
    });
    await request.populate(requestPopulate);
    return res.status(201).json({ request });

  } catch (error) {
    console.error(error);
    const status = error.status || (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
    return res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : error.message });
  }
}

async function deleteRequest(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Request not found." });
    const filter = { _id: req.params.id };
    if (req.user.role === "receiver") {
      filter.receiver = req.user._id;
    } else if (req.user.role === "provider") {
      const ownedListings = await Listing.find({ provider: req.user._id }).distinct("_id");
      filter.listing = { $in: ownedListings };
    } else if (req.user.role !== "admin") {
      return res.status(403).json({ message: "You do not have permission to do that." });
    }
    const request = await FoodRequest.findOne(filter);
    if (!request) return res.status(404).json({ message: "Request not found." });

    if (["pending", "accepted", "collected"].includes(request.status)) {
      return res.status(409).json({ message: "Complete this pickup before deleting the request." });
    }

    await FoodRequest.updateOne(
      { _id: request._id },
      { $addToSet: { deletedBy: req.user._id } },
    );
    return res.json({ message: "Request removed from your list." });
  } catch (error) {
    console.error(error);
    const status = error.status || (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
    return res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : error.message });
  }
}

async function updateRequestStatus(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Request not found." });
    const request = await FoodRequest.findById(req.params.id).populate({ path: "listing", populate: { path: "provider", select: "name" } });
    if (!request) return res.status(404).json({ message: "Request not found." });
    const listing = request.listing;
    if (!listing) return res.status(404).json({ message: "Food listing not found." });
    const status = req.body.status;
    if (!canChangeRequestStatus({ user: req.user, request, listing, nextStatus: status })) return res.status(403).json({ message: "That status change is not allowed for your account." });
    await applyRequestStatus({ request, listing, status });
    await sendRequestStatusMessage({ user: req.user, request, listing, status });
    const updatedRequest = await FoodRequest.findById(request._id).populate(requestPopulate);
    return res.json({ request: updatedRequest });

  } catch (error) {
    console.error(error);
    const status = error.status || (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
    return res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : error.message });
  }
}

module.exports = { getRequests, createRequest, updateRequestStatus, deleteRequest };
