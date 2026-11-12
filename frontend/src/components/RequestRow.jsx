import { Check, CheckCircle2, Clock3, MapPin, PackageCheck, Trash2 } from "lucide-react";
import { dateText, units } from "../utils.js";
import { StatusBadge } from "./StatusBadge.jsx";
export function RequestRow({ item, user, onStatus, onDelete, busy }) {
  const isProvider = user.role === "provider";
  const listing = item.listing || {};
  const canRespondToPendingRequest = isProvider && item.status === "pending";
  const canMarkCollected = !isProvider && item.status === "accepted";
  const canComplete = isProvider && item.status === "collected";
  return (
    <article className="request-card">
      <div className="request-main">
        <span className={`status-dot status-${item.status}`} />
        <div>
          <div className="request-title">
            {listing.name || "Food listing"}{" "}
            <StatusBadge status={item.status} />

          </div>
          <p>
            {isProvider
              ? `Requested by ${item.receiver?.name || "a receiver"}`
              : `From ${listing.provider?.name || "a local provider"}`}{" "}
            · {units(item.quantity)} · Pickup {dateText(item.pickupTime)}
          </p>
          {item.note && <small className="request-note">“{item.note}”</small>}
        </div>
      </div>
      <div className="request-actions">
        {canRespondToPendingRequest && (
          <>
            <button
              className="button button-outline small-button"
              disabled={busy}
              onClick={() => onStatus("rejected")}
            >
              Decline
            </button>
            <button
              className="button button-primary small-button"
              disabled={busy}
              onClick={() => onStatus("accepted")}
            >
              <Check size={14} /> Accept
            </button>
          </>
        )}
        {canMarkCollected && (
          <button
            className="button button-primary small-button"
            disabled={busy}
            onClick={() => onStatus("collected")}
          >
            <PackageCheck size={14} /> Mark collected
          </button>
        )}
        {canComplete && (
          <button
            className="button button-primary small-button"
            disabled={busy}
            onClick={() => onStatus("completed")}
          >
            <CheckCircle2 size={14} /> Complete
          </button>
        )}
        <button
          className="button button-outline small-button request-delete"
          disabled={busy}
          onClick={() => onDelete(item)}
          aria-label={`Delete request for ${listing.name || "food listing"}`}
        >
          <Trash2 size={13} /> Delete
        </button>
      </div>
    </article>
  );
}
