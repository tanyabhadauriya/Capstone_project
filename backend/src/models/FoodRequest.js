const mongoose = require("mongoose");
const foodRequestSchema = new mongoose.Schema({
  listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true, index: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  quantity: { type: Number, required: true, min: 1, validate: Number.isInteger },
  pickupTime: { type: Date, required: true },
  note: { type: String, default: "", trim: true, maxlength: 600 },
  deletedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  status: { type: String, enum: ["pending", "accepted", "rejected", "collected", "completed", "cancelled"], default: "pending", index: true },
}, { timestamps: true });

foodRequestSchema.index({ listing: 1, receiver: 1, status: 1 });
const FoodRequest = mongoose.model("FoodRequest", foodRequestSchema);

module.exports = { FoodRequest };
