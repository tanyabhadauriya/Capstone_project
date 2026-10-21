import { Router } from "express";
import mongoose from "mongoose";
import { Listing } from "../models/Listing.js";
import { FoodRequest } from "../models/FoodRequest.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { httpError } from "../middleware/errors.js";
import {
  cleanImageUrl,
  parseCoordinate,
  parseDate,
  parseNewListing,
  parseQuantity,
} from "../lib/listingValidation.js";

const router = Router();
const providerFields = "name";
const populated = (query) => query.populate("provider", providerFields);
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

router.get("/mine", authenticate, authorize("provider"), async (req, res) => {
  const listings = await populated(
    Listing.find({ provider: req.user._id }).sort({ createdAt: -1 }),
  );
  return res.json({ listings });
});

router.get("/", async (req, res) => {
  const filter = {
    status: "available",
    availableQuantity: { $gt: 0 },
    availableUntil: { $gt: new Date() },
  };
  const search = String(req.query.search || "").trim();
  const category = String(req.query.category || "").trim();
  const location = String(req.query.location || "").trim();
  const hours = Number(req.query.availability);

  if (category) filter.category = category;
  if (location) {
    filter.pickupLocation = { $regex: escapeRegex(location), $options: "i" };
  }
  if (search) {
    const safeSearch = escapeRegex(search);
    filter.$or = [
      { name: { $regex: safeSearch, $options: "i" } },
      { description: { $regex: safeSearch, $options: "i" } },
      { pickupLocation: { $regex: safeSearch, $options: "i" } },
    ];
  }
  if (Number.isFinite(hours) && hours > 0) {
    filter.availableUntil.$lte = new Date(
      Date.now() + Math.min(hours, 720) * 3600000,
    );
  }

  const listings = await populated(
    Listing.find(filter).sort({ createdAt: -1 }),
  );
  return res.json({ listings });
});

router.get("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw httpError(404, "Food listing not found.");
  }
  const listing = await populated(Listing.findById(req.params.id));
  if (!listing || listing.status === "removed") {
    throw httpError(404, "Food listing not found.");
  }
  return res.json({ listing });
});

router.post("/", authenticate, authorize("provider"), async (req, res) => {
  const listingInput = parseNewListing(req.body);
  const listing = await Listing.create({
    provider: req.user._id,
    ...listingInput,
    availableQuantity: listingInput.quantity,
  });
  await listing.populate("provider", providerFields);
  return res.status(201).json({ listing });
});

router.patch("/:id", authenticate, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw httpError(404, "Food listing not found.");
  }
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw httpError(404, "Food listing not found.");
  if (
    req.user.role !== "admin" &&
    listing.provider.toString() !== req.user.id
  ) {
    throw httpError(403, "You can only edit your own listings.");
  }

  const activePickup = await FoodRequest.exists({
    listing: listing._id,
    status: { $in: ["accepted", "collected"] },
  });
  if (activePickup) {
    throw httpError(409, "This listing has an active pickup and cannot be edited.");
  }

  for (const field of ["name", "category", "unit", "pickupLocation", "description"]) {
    if (req.body[field] !== undefined) {
      listing[field] = String(req.body[field]).trim();
    }
  }
  if (req.body.imageUrl !== undefined) {
    listing.imageUrl = cleanImageUrl(req.body.imageUrl);
  }
  if (req.body.availableUntil !== undefined) {
    const availableUntil = parseDate(req.body.availableUntil);
    if (availableUntil <= new Date()) {
      throw httpError(400, "Availability time must be in the future.");
    }
    listing.availableUntil = availableUntil;
  }
  if (req.body.latitude !== undefined) {
    listing.latitude = parseCoordinate(req.body.latitude, "latitude", -90, 90);
  }
  if (req.body.longitude !== undefined) {
    listing.longitude = parseCoordinate(req.body.longitude, "longitude", -180, 180);
  }
  if (req.body.quantity !== undefined) {
    const quantity = parseQuantity(req.body.quantity);
    const reserved = listing.quantity - listing.availableQuantity;
    if (quantity < reserved) {
      throw httpError(409, "The new quantity cannot be lower than food already reserved.");
    }
    listing.quantity = quantity;
    listing.availableQuantity = quantity - reserved;
    if (listing.availableQuantity > 0 && listing.status === "reserved") {
      listing.status = "available";
    }
  }

  await listing.save();
  await listing.populate("provider", providerFields);
  return res.json({ listing });
});

router.delete("/:id", authenticate, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw httpError(404, "Food listing not found.");
  }
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw httpError(404, "Food listing not found.");
  if (
    req.user.role !== "admin" &&
    listing.provider.toString() !== req.user.id
  ) {
    throw httpError(403, "You can only remove your own listings.");
  }

  const activePickup = await FoodRequest.exists({
    listing: listing._id,
    status: { $in: ["accepted", "collected"] },
  });
  if (activePickup) {
    throw httpError(409, "This listing has an active pickup and cannot be removed.");
  }

  listing.status = "removed";
  await listing.save();
  return res.json({ message: "Listing removed." });
});

export default router;
