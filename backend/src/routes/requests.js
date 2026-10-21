import { Router } from "express";
import mongoose from "mongoose";
import { FoodRequest } from "../models/FoodRequest.js";
import { Listing } from "../models/Listing.js";
import { Message } from "../models/Message.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { httpError } from "../middleware/errors.js";
import { canChangeRequestStatus } from "../lib/requestPermissions.js";
import {
  applyRequestStatus,
  sendRequestStatusMessage,
} from "../services/requestWorkflow.js";

const router = Router();
const requestPopulate = [
  { path: "receiver", select: "name email role" },
  { path: "listing", populate: { path: "provider", select: "name" } },
];

router.use(authenticate);

router.get("/", async (req, res) => {
  let filter = {};
  if (req.user.role === "receiver") filter.receiver = req.user._id;
  if (req.user.role === "provider") {
    const ownedListings = await Listing.find({ provider: req.user._id }).distinct("_id");
    filter.listing = { $in: ownedListings };
  }
  const requests = await FoodRequest.find(filter)
    .populate(requestPopulate)
    .sort({ createdAt: -1 });
  return res.json({ requests });
});

router.post("/", authorize("receiver"), async (req, res) => {
  const { listingId, pickupTime } = req.body;
  if (!mongoose.isValidObjectId(listingId)) {
    throw httpError(404, "Food listing not found.");
  }

  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw httpError(400, "Enter a positive whole-number quantity.");
  }
  const pickup = new Date(pickupTime);
  if (!pickupTime || Number.isNaN(pickup.getTime()) || pickup <= new Date()) {
    throw httpError(400, "Choose a pickup time in the future.");
  }

  const listing = await Listing.findById(listingId).populate("provider", "name");
  if (
    !listing ||
    listing.status !== "available" ||
    listing.availableUntil <= new Date() ||
    listing.availableQuantity < quantity
  ) {
    throw httpError(409, "This listing is no longer available in that quantity.");
  }
  if (listing.provider._id.equals(req.user._id)) {
    throw httpError(400, "You cannot request food from your own listing.");
  }

  const activeRequest = await FoodRequest.exists({
    listing: listing._id,
    receiver: req.user._id,
    status: { $in: ["pending", "accepted", "collected"] },
  });
  if (activeRequest) {
    throw httpError(409, "You already have an active request for this listing.");
  }

  const request = await FoodRequest.create({
    listing: listing._id,
    receiver: req.user._id,
    quantity,
    pickupTime: pickup,
    note: String(req.body.note || "").trim().slice(0, 600),
  });
  await Message.create({
    toUser: listing.provider._id,
    title: "New food request",
    body: `${req.user.name} requested ${quantity} ${listing.unit || "portions"} of ${listing.name}.`,
  });
  await request.populate(requestPopulate);
  return res.status(201).json({ request });
});

router.patch("/:id/status", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw httpError(404, "Request not found.");
  }
  const request = await FoodRequest.findById(req.params.id).populate({
    path: "listing",
    populate: { path: "provider", select: "name" },
  });
  if (!request) throw httpError(404, "Request not found.");
  const listing = request.listing;
  if (!listing) throw httpError(404, "Food listing not found.");

  const status = req.body.status;
  if (!canChangeRequestStatus({ user: req.user, request, listing, nextStatus: status })) {
    throw httpError(403, "That status change is not allowed for your account.");
  }

  await applyRequestStatus({ request, listing, status });
  await sendRequestStatusMessage({ user: req.user, request, listing, status });
  const updatedRequest = await FoodRequest.findById(request._id).populate(requestPopulate);
  return res.json({ request: updatedRequest });
});

export default router;
