function idOf(value) {
  if (typeof value?.toHexString === "function") return value.toHexString();

  const id = value?._id ?? value?.id ?? value;
  return typeof id?.toHexString === "function" ? id.toHexString() : String(id);
}

function ownsResource(userId, resourceOwner) {
  return idOf(userId) === idOf(resourceOwner);
}

function canChangeRequestStatus({ user, request, listing, nextStatus }) {
  const providerOwnsListing =
    user.role === "provider" && ownsResource(user._id, listing.provider);
  const receiverOwnsRequest =
    user.role === "receiver" && ownsResource(user._id, request.receiver);

  const providerCanRespond =
    providerOwnsListing &&
    request.status === "pending" &&
    ["accepted", "rejected"].includes(nextStatus);
  const receiverCanCollect =
    receiverOwnsRequest &&
    request.status === "accepted" &&
    nextStatus === "collected";
  const providerCanComplete =
    providerOwnsListing &&
    request.status === "collected" &&
    nextStatus === "completed";

  return providerCanRespond || receiverCanCollect || providerCanComplete;
}

module.exports = { canChangeRequestStatus };
