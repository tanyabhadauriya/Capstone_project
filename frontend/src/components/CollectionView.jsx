import { ArrowRight, Truck } from "lucide-react";
import { useState } from "react";
import { RequestRow } from "./RequestRow.jsx";

export function CollectionView({ requests, user, busy, onStatus, onDelete }) {
  const [filter, setFilter] = useState("all");
  const stages = ["all", "accepted", "collected", "completed"];
  const visible = requests.filter(
    (item) => filter === "all" || item.status === filter,
  );
  return (
    <>
      <div className="collection-intro">
        <div className="collection-step">
          <span>1</span>
          <strong>Accepted</strong>
          <small>Pickup confirmed</small>
        </div>
        <ArrowRight size={16} />
        <div className="collection-step">
          <span>2</span>
          <strong>Collected</strong>
          <small>Food picked up</small>
        </div>
        <ArrowRight size={16} />
        <div className="collection-step">
          <span>3</span>
          <strong>Completed</strong>
          <small>Redistribution done</small>
        </div>
      </div>
      <div className="collection-filters">
        {stages.map((stage) => (
          <button
            key={stage}
            className={`category-chip ${filter === stage ? "selected" : ""}`}
            onClick={() => setFilter(stage)}
          >
            {stage === "all"
              ? "All pickups"
              : stage[0].toUpperCase() + stage.slice(1)}
          </button>
        ))}
      </div>
      {visible.length ? (
        <div className="request-list">
          {visible.map((item) => (
            <RequestRow
              key={item._id}
              item={item}
              user={user}
              onStatus={(status) => onStatus(item, status)}
              onDelete={onDelete}
              busy={busy}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state panel-empty">
          <div className="empty-icon">
            <Truck size={24} />
          </div>
          <h3>No pickups in this stage</h3>
          <p>
            Accepted requests will appear here as food moves through collection.
          </p>
        </div>
      )}
    </>
  );
}
