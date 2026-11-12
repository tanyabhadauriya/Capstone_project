import {
  ArrowDownRight,
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Compass,
  Heart,
  Home,
  Inbox,
  Leaf,
  List,
  LogOut,
  Map,
  MapPin,
  Menu,
  MessageCircle,
  PackageCheck,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
  Utensils,
  X,
} from "lucide-react";
import { dateText, initials } from "../utils.js";

export function DashboardActivity({
  requests,
  onBrowse,
  onAdd,
  onMap,
}) {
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
                <span className={`activity-mark activity-${item.status}`}>
                  <ActivityIcon status={item.status} />
                </span>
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
function ActivityIcon({ status }) {
  return status === "completed" ? (
    <CheckCircle2 size={15} />
  ) : status === "collected" ? (
    <Truck size={15} />
  ) : status === "accepted" ? (
    <Check size={15} />
  ) : (
    <Inbox size={15} />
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
