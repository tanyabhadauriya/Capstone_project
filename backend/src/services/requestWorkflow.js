const { FoodRequest } = require("../models/FoodRequest.js");
const { Listing } = require("../models/Listing.js");
const { Message } = require("../models/Message.js");
const { httpError } = require("../middleware/errors.js");
async function reserveListingQuantity(listing, request) {
  const reservation = await Listing.findOneAndUpdate(
    {
      _id: listing._id,
      status: "available",
      availableUntil: { $gt: new Date() },
      availableQuantity: { $gte: request.quantity },
    },
    { $inc: { availableQuantity: -request.quantity } },
    { new: true },
  );

  if (!reservation) {
    throw httpError(409, "There is not enough food left to accept this request.");
  }
  if (reservation.availableQuantity === 0) {
    await Listing.updateOne(
      { _id: reservation._id, availableQuantity: 0, status: "available" },
      { $set: { status: "reserved" } },
    );
  }

  const accepted = await FoodRequest.findOneAndUpdate(
    { _id: request._id, status: "pending" },
    { $set: { status: "accepted" } },
    { new: true },
  );
  if (!accepted) {
    await Listing.updateOne(
      { _id: listing._id },
      {
        $inc: { availableQuantity: request.quantity },
        $set: { status: "available" },
      },
    );
    throw httpError(409, "This request has already been updated.");
  }
}

async function applyRequestStatus({ request, listing, status }) {
  if (status === "accepted") {
    await reserveListingQuantity(listing, request);
    return;
  }

  const updated = await FoodRequest.findOneAndUpdate(
    { _id: request._id, status: request.status },
    { $set: { status } },
    { new: true },
  );
  if (!updated) throw httpError(409, "This request has already been updated.");
}

async function sendRequestStatusMessage({ user, request, listing, status }) {
  const recipient = user.role === "receiver" ? listing.provider._id : request.receiver;
  const titles = {
    accepted: "Your request was accepted",
    rejected: "Your request was declined",
    collected: "Pickup marked collected",
    completed: "Pickup completed",
  };
  await Message.create({
    toUser: recipient,
    title: titles[status],
    body: `${listing.name} is now ${status}.`,
  });
}

module.exports = { applyRequestStatus, sendRequestStatusMessage };
