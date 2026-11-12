import { ArrowRight, Clock3, MapPin, ShieldCheck, Users } from "lucide-react";
import { useState } from "react";
import { dateText, initials, units } from "../utils.js";
import { foodPhotos } from "./foodPhotos.js";

export function ListingDetails({
  listing,
  user,
  token,
  onRequest,
  onJoin,
  error,
  busy,
  onEdit,
  onDelete,
  onMap,
}) {
  const [quantity, setQuantity] = useState(1);
  const [pickupTime, setPickupTime] = useState("");
  const [note, setNote] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const ownerId =
    listing.provider?._id || listing.provider?.id || listing.provider;
  const canManage =
    user &&
    (user.role === "admin" ||
      (user.role === "provider" && user.id === ownerId));
  return (
    <div className="details-content">
      <img
        className="details-photo"
        src={
          listing.imageUrl ||
          `https://images.unsplash.com/${foodPhotos[0]}?auto=format&fit=crop&w=1000&q=80`
        }
        alt={listing.name}
      />
      <div className="details-body">
        <span className="food-category detail-category">
          {listing.category}
        </span>
        <h2>{listing.name}</h2>
        <div className="details-meta">
          <span>
            <MapPin size={15} />
            {listing.pickupLocation}
          </span>
          <span>
            <Clock3 size={15} />
            Available until {dateText(listing.availableUntil)}
          </span>
          <span>
            <Users size={15} />
            {units(listing.availableQuantity)} left
          </span>
        </div>
        <p className="details-description">
          {listing.description ||
            "A fresh community share. Get in touch by sending a request to coordinate a pickup."}
        </p>
        <div className="provider-detail">
          <span className="provider-avatar">
            {initials(listing.provider?.name)}
          </span>
          <span>
            <small>Shared by</small>
            <strong>{listing.provider?.name || "Community provider"}</strong>
          </span>
          <button className="text-button" onClick={onMap}>
            <MapPin size={14} /> View map
          </button>
        </div>
        {canManage && error && <div className="form-error">{error}</div>}
        {canManage && (
          <div className="listing-manage-actions">
            <button
              className="button button-outline small-button"
              onClick={onEdit}
            >
              Edit listing
            </button>
            {confirmDelete ? (
              <>
                <span>Remove this listing?</span>
                <button
                  className="button button-danger small-button"
                  disabled={busy}
                  onClick={onDelete}
                >
                  Confirm
                </button>
                <button
                  className="button button-outline small-button"
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                className="button button-danger small-button"
                onClick={() => setConfirmDelete(true)}
              >
                Remove
              </button>
            )}
          </div>
        )}
        {!token ? (
          <button className="button button-dark full-button" onClick={onJoin}>
            Join to request this food <ArrowRight size={16} />
          </button>
        ) : user?.role === "receiver" ? (
          <form
            className="request-form"
            onSubmit={(e) => {
              e.preventDefault();
              onRequest({ quantity: Number(quantity), pickupTime, note });
            }}
          >
            <h3>Request a pickup</h3>
            <label className="field-label">
              How many {listing.unit || "portions"}?
              <input
                type="number"
                min="1"
                max={listing.availableQuantity}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </label>
            <label className="field-label">
              When can you pick it up?
              <input
                type="datetime-local"
                min={new Date().toISOString().slice(0, 16)}
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                required
              />
            </label>
            <label className="field-label">
              Note for the provider <span className="optional">(optional)</span>
              <textarea
                rows="2"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength="500"
                placeholder="Anything they should know?"
              />
            </label>
            {error && <div className="form-error">{error}</div>}
            <button className="button button-dark full-button" disabled={busy}>
              {busy ? "Sending…" : "Send request"} <ArrowRight size={16} />
            </button>
          </form>
        ) : (
          <div className="provider-note">
            <ShieldCheck size={17} />
            {user?.role === "provider"
              ? "Sign in as a receiver to request a pickup."
              : "Admin accounts can oversee platform activity."}
          </div>
        )}
      </div>
    </div>
  );
}
