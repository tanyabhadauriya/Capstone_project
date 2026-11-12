import { CheckCircle2, Heart, PackageCheck, Users } from "lucide-react";
import { DashboardActivity, Metric } from "./Dashboard.jsx";
import { AdminDashboard } from "./CommunityViews.jsx";

export function WorkspaceDashboard({ user, stats, adminOverview, listings, requests, selectPage, openListing }) {
  if (user.role === "admin") return <AdminDashboard overview={adminOverview} />;

  return (
    <>
      <section className="welcome-card">
        <div className="welcome-copy">
          <span className="welcome-pill">YOUR FOODSHARE OVERVIEW</span>
          <h2>Your community,<br />at a glance.</h2>
          <p>Here’s what people are sharing and picking up.</p>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <img
            src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80"
            alt=""
            loading="lazy"
          />
        </div>
        <div className="welcome-summary">
          <span className="summary-label">SHARED SO FAR</span>
          <strong>{stats.foodRedistributed}</strong>
          <span>portions shared</span>
          <small>by your FoodShare community</small>
        </div>
      </section>
      <div className="metric-grid">
        <Metric icon={<PackageCheck />} label="Food listings" value={stats.listings} hint="shared with the community" />
        <Metric icon={<CheckCircle2 />} label="Completed pickups" value={stats.completedRequests} hint="good food found a home" />
        <Metric icon={<Users />} label="Community members" value={stats.providers + stats.receivers} hint="providers and receivers" />
        <Metric icon={<Heart />} label="Portions redistributed" value={stats.foodRedistributed} hint="and counting" />
      </div>
      <DashboardActivity
        listings={listings}
        requests={requests}
        onBrowse={() => selectPage("discover")}
        onAdd={() => selectPage("add")}
        onMap={() => selectPage("map")}
        onOpen={openListing}
      />
    </>
  );
}
