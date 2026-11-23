import { ArrowRight, MapPin, Plus, Search } from "lucide-react";
import { dateText } from "../utils.js";

export function DashboardActivity({ requests, onBrowse, onAdd, onMap }) {
  const recent = [...requests]
    .sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt) -
        new Date(a.updatedAt || a.createdAt),
    )
    .slice(0, 4);
  return (
    <section className="dashboard-lower">
      <div className="dashboard-quick">
        <section className="quick-panel">
          <div className="subsection-heading">
            <div>
              <h2>Quick actions</h2>
              <p>What would you like to do?</p>
            </div>
          </div>
          <button className="quick-action quick-share" onClick={onAdd}>
            <span>
              <Plus size={18} />
            </span>
            <span>
              <strong>Add surplus food</strong>
              <small>Share a new food listing</small>
            </span>
            <ArrowRight size={15} />
          </button>
          <button className="quick-action quick-browse" onClick={onBrowse}>
            <span>
              <Search size={18} />
            </span>
            <span>
              <strong>Browse food</strong>
              <small>Find something nearby</small>
            </span>
            <ArrowRight size={15} />
          </button>
          <button className="quick-action quick-map" onClick={onMap}>
            <span>
              <MapPin size={18} />
            </span>
            <span>
              <strong>View map</strong>
              <small>See food pickup locations</small>
            </span>
            <ArrowRight size={15} />
          </button>
        </section>
        <section className="activity-panel">
          <div className="subsection-heading">
            <div>
              <h2>Recent activity</h2>
              <p>Latest updates on your requests.</p>
            </div>
          </div>
          {recent.length ? (
            recent.map((item) => (
              <div className="activity-item" key={item._id}>
                <span>
                  <strong>{activityLabel(item.status)}</strong>
                  <small>
                    {item.listing?.name || "Food request"} ·{" "}
                    {dateText(item.updatedAt || item.createdAt)}
                  </small>
                </span>
              </div>
            ))
          ) : (
            <p className="dashboard-empty-note">
              New request updates will appear here.
            </p>
          )}
        </section>
      </div>
    </section>
  );
}
function activityLabel(status) {
  return (
    {
      pending: "Food request received",
      accepted: "Request accepted",
      rejected: "Request declined",
      collected: "Food collected",
      completed: "Request completed",
    }[status] || "FoodShare update"
  );
}
export function ImpactStat({ value, label }) {
  return (
    <div className="impact-stat">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}
export function Metric({ label, value, hint }) {
  return (
    <div className="metric-card">
      <strong>{Number(value || 0).toLocaleString()}</strong>
      <span className="metric-label">{label}</span>
      <small>{hint}</small>
    </div>
  );
}
