const { httpError } = require("../middleware/errors.js");
function parseDate(value, label = "Availability time") {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) {
    throw httpError(400, `Enter a valid ${label.toLowerCase()}.`);
  }
  return date;
}

function parseQuantity(value) {
  const quantity = Number(value);
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw httpError(400, "Quantity must be a positive whole number.");
  }
  return quantity;
}

function parseCoordinate(value, field, min, max) {
  if (value === "" || value == null) return null;
  const coordinate = Number(value);
  if (!Number.isFinite(coordinate) || coordinate < min || coordinate > max) {
    const message = field === "latitude"
      ? "Latitude must be between -90 and 90."
      : "Longitude must be between -180 and 180.";
    throw httpError(400, message);
  }
  return coordinate;
}

function parseCoordinates(body) {
  return {
    latitude: parseCoordinate(body.latitude, "latitude", -90, 90),
    longitude: parseCoordinate(body.longitude, "longitude", -180, 180),
  };
}

function cleanImageUrl(value) {
  const url = String(value || "").trim();
  if (url && !/^https?:\/\//i.test(url)) {
    throw httpError(400, "Image URL must use http or https.");
  }
  return url;
}

function parseNewListing(body) {
  const name = String(body.name || "").trim();
  const category = String(body.category || "").trim();
  const pickupLocation = String(body.pickupLocation || "").trim();
  if (!name || !category || !pickupLocation) {
    throw httpError(400, "Add a food name, category, and pickup location.");
  }

  const availableUntil = parseDate(body.availableUntil);
  if (availableUntil <= new Date()) {
    throw httpError(400, "Availability time must be in the future.");
  }

  return {
    name,
    category,
    pickupLocation,
    quantity: parseQuantity(body.quantity),
    availableUntil,
    ...parseCoordinates(body),
    unit: String(body.unit || "portions").trim().slice(0, 30),
    description: String(body.description || "").trim(),
    imageUrl: cleanImageUrl(body.imageUrl),
  };
}

module.exports = { parseDate, parseQuantity, parseCoordinate, parseCoordinates, cleanImageUrl, parseNewListing };
