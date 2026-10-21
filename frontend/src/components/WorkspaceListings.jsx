import { Plus, Utensils } from "lucide-react";
import { FoodCard, ListingForm } from "./FoodComponents.jsx";

export function WorkspaceListings({ mine, openListing, selectPage }) {
  if (mine.length) {
    return (
      <div className="food-grid dashboard-food-grid">
        {mine.map((item, index) => (
          <FoodCard key={item._id} listing={item} index={index} onClick={() => openListing(item)} />
        ))}
      </div>
    );
  }

  return (
    <div className="empty-state panel-empty">
      <div className="empty-icon"><Utensils size={24} /></div>
      <h3>Your first listing starts here</h3>
      <p>Share surplus food and help it find a good home nearby.</p>
      <button className="button button-dark" onClick={() => selectPage("add")}>
        <Plus size={16} /> Create a listing
      </button>
    </div>
  );
}

export function WorkspaceListingForm({ busy, error, createListing }) {
  return (
    <section className="page-form-card">
      <ListingForm busy={busy} error={error} onSubmit={createListing} />
    </section>
  );
}