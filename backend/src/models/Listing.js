const mongoose = require("mongoose");
const listingSchema = new mongoose.Schema(
  {
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, required: true, trim: true, maxlength: 60 },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isInteger,
    },
    availableQuantity: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isInteger,
    },
    unit: { type: String, default: "portions", trim: true, maxlength: 30 },
    availableUntil: { type: Date, required: true, index: true },
    pickupLocation: {
      type: String,
      required: true,
      trim: true,
      maxlength: 240,
    },
    latitude: { type: Number, min: -90, max: 90, default: null },
    longitude: { type: Number, min: -180, max: 180, default: null },
    description: { type: String, default: "", trim: true, maxlength: 1200 },
    imageUrl: { type: String, default: "", maxlength: 1000 },
    status: {
      type: String,
      enum: ["available", "reserved", "removed"],
      default: "available",
      index: true,
    },
  },
  { timestamps: true },
);

listingSchema.index({
  name: "text",
  description: "text",
  pickupLocation: "text",
});
const Listing = mongoose.model("Listing", listingSchema);

module.exports = { Listing };
