import { CheckCircle2, Heart, PackageCheck, ShieldCheck, Users } from "lucide-react";
import { initials } from "../utils.js";
import { Metric } from "./Dashboard.jsx";
import { StatusBadge } from "./StatusBadge.jsx";

export function AdminPanel({ overview, onOpen }) {
  if (!overview)
    return <AdminLoading />;
  return (
    <>
      <AdminDashboard overview={overview} />
      <section className="admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2>Recent requests</h2>
            <p>Review requests and their current collection stage.</p>
          </div>
          <span>{overview.requests.length} shown</span>
        </div>
        <div className="admin-table">
          <div className="admin-row admin-request-row admin-table-heading">
            <span>Food</span>
            <span>Receiver</span>
            <span>Status</span>
          </div>
          {overview.requests.length ? (
            overview.requests.slice(0, 10).map((item) => (
              <div className="admin-row admin-request-row" key={item._id}>
                <span>{item.listing?.name || "Removed listing"}</span>
                <span>{item.receiver?.name || "Receiver"}</span>
                <span>
                  <StatusBadge status={item.status} />

                </span>
              </div>
            ))
          ) : (
            <p className="admin-empty-row">
              No requests have been submitted yet.
            </p>
          )}
        </div>
      </section>
      <section className="admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2>Food listings</h2>
            <p>Current listings and their availability.</p>
          </div>
          <span>{overview.listings.length}</span>
        </div>
        <div className="admin-table">
          <div className="admin-row admin-listing-row admin-table-heading">
            <span>Listing</span>
            <span>Provider</span>
            <span>Available</span>
          </div>
          {overview.listings.slice(0, 12).map((item) => (
            <button
              className="admin-row admin-listing-row admin-listing-button"
              key={item._id}
              onClick={() => onOpen(item)}
            >
              <span>{item.name}</span>
              <span>{item.provider?.name || "Provider"}</span>
              <span>
                {item.availableQuantity} {item.unit || "portions"}
              </span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
export function AdminDashboard({ overview }) {
  if (!overview)
    return <AdminLoading />;
  return (
    <>
      <div className="metric-grid admin-metrics">
        <Metric
          icon={<PackageCheck />}
          label="Food listings"
          value={overview.stats.listings}
          hint="all listings on the platform"
        />
        <Metric
          icon={<CheckCircle2 />}
          label="Requests"
          value={overview.stats.requests}
          hint="all request statuses"
        />
        <Metric
          icon={<Users />}
          label="Accounts"
          value={overview.stats.users}
          hint="providers, receivers, and admins"
        />
        <Metric
          icon={<Heart />}
          label="Food redistributed"
          value={overview.requests
            .filter((item) => item.status === "completed")
            .reduce((sum, item) => sum + item.quantity, 0)}
          hint="portions from recent completed requests"
        />
      </div>
      <section className="admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2>Community members</h2>
            <p>Latest accounts registered on FoodShare</p>
          </div>
          <span>{overview.users.length} shown</span>
        </div>
        <div className="admin-table">
          <div className="admin-row admin-table-heading">
            <span>Member</span>
            <span>Email</span>
            <span>Role</span>
          </div>
          {overview.users.map((member) => (
            <div className="admin-row" key={member._id}>
              <span className="admin-member">
                <span className="provider-avatar">{initials(member.name)}</span>
                {member.name}
              </span>
              <span>{member.email}</span>
              <span>
                <span className={`role-pill table-role role-${member.role}`}>
                  {member.role}
                </span>
              </span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function AdminLoading() {
  return (
    <div className="empty-state panel-empty">
      <div className="empty-icon"><ShieldCheck size={24} /></div>
      <h3>Loading platform overview</h3>
      <p>Gathering the latest community activity.</p>
    </div>
  );
}