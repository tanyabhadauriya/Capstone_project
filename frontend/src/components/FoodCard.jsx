import { ArrowUpRight, Clock3, MapPin } from "lucide-react";
import { dateText, initials, units } from "../utils.js";
import { foodPhotos } from "./foodPhotos.js";

export function FoodCard({ listing, index, onClick }) {
  const photo =
    listing.imageUrl ||
    `https://images.unsplash.com/${foodPhotos[index % foodPhotos.length]}?auto=format&fit=crop&w=800&q=80`;
  return (
    <button className="food-card" onClick={onClick}>
      <div className="food-image-wrap">
        <img className="food-image" src={photo} alt={listing.name} />
        <span
          className={`food-category category-${(listing.category || "").toLowerCase().replace(/\s/g, "-")}`}
        >
          {listing.category}
        </span>
        <span className="fresh-tag">
          <span /> Fresh find
        </span>
        <span className="card-image-tint" />
      </div>
      <div className="food-card-content">
        <div className="card-title-row">
          <h3>{listing.name}</h3>
          <span className="card-arrow">
            <ArrowUpRight size={17} />
          </span>
        </div>
        <div className="food-meta">
          <span>
            <MapPin size={14} />
            {listing.pickupLocation}
          </span>
          <span>
            <Clock3 size={14} />
            Until {dateText(listing.availableUntil)}
          </span>
        </div>
        <div className="food-card-bottom">
          <span className="provider-name">
            <span className="provider-avatar">
              {initials(listing.provider?.name)}
            </span>
            {listing.provider?.name || "Community provider"}
          </span>
          <span className="quantity-pill">
            {units(listing.availableQuantity)}
          </span>
        </div>
      </div>
    </button>
  );
}
