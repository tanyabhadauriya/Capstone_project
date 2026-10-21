import { CheckCircle2, Heart, Leaf, PackageCheck, Sparkles, Users } from "lucide-react";
import { DashboardActivity, Metric } from "./Dashboard.jsx";
import { AdminDashboard } from "./CommunityViews.jsx";

export function WorkspaceDashboard({ user, stats, adminOverview, listings, requests, selectPage, openListing }) {
  if (user.role === "admin") return <AdminDashboard overview={adminOverview} />;

  return (
    <>
      <section className="welcome-card">
        <div className="welcome-copy">
          <span className="welcome-pill"><Sparkles size={13} /> YOUR COMMUNITY IMPACT</span>
          <h2>Good things grow<br />when we <em>share.</em></h2>
          <p>Thanks for being part of a kinder, less wasteful food system.</p>
        </div>
        <div className="welcome-art">
          <div className="art-circle"><Leaf size={72} /></div>
          <div className="art-stat">
            <strong>{stats.foodRedistributed}</strong>
            <span>portions shared<br />across the community</span>
          </div>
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
