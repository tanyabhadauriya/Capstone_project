import { LogOut } from "lucide-react";
import { initials } from "../utils.js";

export function ProfilePage({ user, signOut }) {
  return (
    <section className="profile-page-card">
      <span className="avatar profile-avatar">{initials(user.name)}</span>
      <div className="profile-page-heading">
        <h2>{user.name}</h2>
        <span className={`role-pill role-${user.role}`}>{user.role}</span>
      </div>
      <p className="profile-page-email">{user.email}</p>
      <div className="profile-details-grid">
        <div>
          <small>Account type</small>
          <strong>{user.role[0].toUpperCase() + user.role.slice(1)}</strong>
        </div>
        <div>
          <small>FoodShare access</small>
          <strong>
            {user.role === "admin"
              ? "Platform overview"
              : user.role === "provider"
                ? "Share and manage food"
                : "Find and request food"}
          </strong>
        </div>
      </div>
      <button className="button button-outline" onClick={signOut}>
        <LogOut size={15} /> Log out
      </button>
    </section>
  );
}
