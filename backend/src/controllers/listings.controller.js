const mongoose = require("mongoose");
const { Listing } = require("../models/Listing.js");
const { FoodRequest } = require("../models/FoodRequest.js");
const { httpError } = require("../lib/httpError.js");
const { storeRemoteImage } = require("../services/imageStorage.js");
const { cleanImageUrl, parseCoordinate, parseDate, parseNewListing, parseQuantity } = require("../lib/listingValidation.js");
const providerFields = "name";
const populated = (query) => query.populate("provider", providerFields);
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function getMyListings(req, res) {
  try {
    const listings = await populated(Listing.find({ provider: req.user._id, status: { $ne: "removed" } }).sort({ createdAt: -1 }));
    return res.json({ listings });

  } catch (error) {
    console.error(error);
    const status = error.status || (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
    return res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : error.message });
  }
}

async function getListings(req, res) {
  try {
    const filter = { status: "available", availableQuantity: { $gt: 0 }, availableUntil: { $gt: new Date() } };
    const search = String(req.query.search || "").trim();
    const category = String(req.query.category || "").trim();
    const location = String(req.query.location || "").trim();
    const hours = Number(req.query.availability);
    if (category) filter.category = category;
    if (location) filter.pickupLocation = { $regex: escapeRegex(location), $options: "i" };
    if (search) {
      const safeSearch = escapeRegex(search);
      filter.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { description: { $regex: safeSearch, $options: "i" } },
        { pickupLocation: { $regex: safeSearch, $options: "i" } },
      ];
    }
    if (Number.isFinite(hours) && hours > 0) filter.availableUntil.$lte = new Date(Date.now() + Math.min(hours, 720) * 3600000);
    const listings = await populated(Listing.find(filter).sort({ createdAt: -1 }));
    return res.json({ listings });

  } catch (error) {
    console.error(error);
    const status = error.status || (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
    return res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : error.message });
  }
}

async function getListing(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Food listing not found." });
    const listing = await populated(Listing.findById(req.params.id));
    if (!listing || listing.status === "removed") return res.status(404).json({ message: "Food listing not found." });
    return res.json({ listing });

  } catch (error) {
    console.error(error);
    const status = error.status || (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
    return res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : error.message });
  }
}

async function createListing(req, res) {
  try {
    const listingInput = parseNewListing(req.body);
    listingInput.imageUrl = await storeRemoteImage(listingInput.imageUrl);
    const listing = await Listing.create({ provider: req.user._id, ...listingInput, availableQuantity: listingInput.quantity });
    await listing.populate("provider", providerFields);
    return res.status(201).json({ listing });

  } catch (error) {
    console.error(error);
    const status = error.status || (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
    return res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : error.message });
  }
}

async function getOwnedOrAdminListing(req) {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(404, "Food listing not found.");
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw httpError(404, "Food listing not found.");
  if (req.user.role !== "admin" && listing.provider.toString() !== req.user.id) throw httpError(403, "You can only manage your own listings.");
  return listing;
}

async function rejectActivePickup(listing, action) {
  const activePickup = await FoodRequest.exists({ listing: listing._id, status: { $in: ["accepted", "collected"] } });
  if (activePickup) throw httpError(409, `This listing has an active pickup and cannot be ${action}.`);
}

async function updateListing(req, res) {
  try {
    const listing = await getOwnedOrAdminListing(req);
    await rejectActivePickup(listing, "edited");
    for (const field of ["name", "category", "unit", "pickupLocation", "description"]) {
      if (req.body[field] !== undefined) listing[field] = String(req.body[field]).trim();
    }
    if (req.body.imageUrl !== undefined) {
      listing.imageUrl = await storeRemoteImage(cleanImageUrl(req.body.imageUrl));
    }
    if (req.body.availableUntil !== undefined) {
      const availableUntil = parseDate(req.body.availableUntil);
      if (availableUntil <= new Date()) return res.status(400).json({ message: "Availability time must be in the future." });
      listing.availableUntil = availableUntil;
    }
    if (req.body.latitude !== undefined) listing.latitude = parseCoordinate(req.body.latitude, "latitude", -90, 90);
    if (req.body.longitude !== undefined) listing.longitude = parseCoordinate(req.body.longitude, "longitude", -180, 180);
    if (req.body.quantity !== undefined) {
      const quantity = parseQuantity(req.body.quantity);
      const reserved = listing.quantity - listing.availableQuantity;
      if (quantity < reserved) return res.status(409).json({ message: "The new quantity cannot be lower than food already reserved." });
      listing.quantity = quantity;
      listing.availableQuantity = quantity - reserved;
      if (listing.availableQuantity > 0 && listing.status === "reserved") listing.status = "available";
    }
    await listing.save();
    await listing.populate("provider", providerFields);
    return res.json({ listing });

  } catch (error) {
    console.error(error);
    const status = error.status || (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
    return res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : error.message });
  }
}

async function removeListing(req, res) {
  try {
    const listing = await getOwnedOrAdminListing(req);
    await rejectActivePickup(listing, "removed");
    listing.status = "removed";
    await listing.save();
    return res.json({ message: "Listing removed." });

  } catch (error) {
    console.error(error);
    const status = error.status || (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
    return res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : error.message });
  }
}

module.exports = { getMyListings, getListings, getListing, createListing, updateListing, removeListing };
