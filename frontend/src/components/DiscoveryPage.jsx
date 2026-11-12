import { ArrowRight, Compass, Heart, Leaf, MapPin, Utensils, X } from "lucide-react";
import { FoodCard } from "./FoodComponents.jsx";

export function DiscoveryPage({
  page,
  categories,
  category,
  setCategory,
  location,
  setLocation,
  availability,
  setAvailability,
  search,
  setSearch,
  error,
  setError,
  listings,
  openListing,
  selectPage,
}) {
  return (
    <>
      {page === "discover" && (
        <>
          <section className="hero">
            <div className="hero-content">
              <div className="eyebrow">
                <span className="eyebrow-dot" /> GOOD FOOD DESERVES A SECOND
                HOME
              </div>
              <h1>
                Share good food.
                <br />
                <span>Grow good things.</span>
              </h1>
              <p className="hero-copy">
                A little less waste. A lot more community.
                <br className="desktop-only" /> Find surplus food near you, or
                pass it along.
              </p>
            </div>
            <div className="hero-visual">
              <div
                className="hero-photo"
                role="img"
                aria-label="Fresh vegetables and ingredients ready to share"
              />
            </div>
            <div className="hero-decoration decor-one" />
            <div className="hero-decoration decor-two" />
          </section>


          <main className="content-section" id="food-listings">
            <div className="section-heading">
              <div>
                <div className="eyebrow section-eyebrow">
                  A LITTLE GOOD, RIGHT AROUND YOU
                </div>
                <h2>
                  Find your next <span>good thing.</span>
                </h2>
                <p>Fresh finds from people in your community.</p>
              </div>
              <div className="nearby-tag">
                <MapPin size={15} /> Community picks
              </div>
            </div>
            <div className="discovery-tools">
              <div className="category-row">
                {categories.map((item, i) => (
                  <button
                    key={item}
                    onClick={() => setCategory(item)}
                    className={`category-chip ${category === item ? "selected" : ""}`}
                  >
                    {i === 0 ? <Compass size={15} /> : null}
                    {item}
                  </button>
                ))}
              </div>
              <div className="filter-row">
                <select
                  className="filter-select"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  aria-label="Filter by pickup location"
                >
                  <option>All locations</option>
                  {[
                    ...new Set(
                      listings
                        .map((item) => item.pickupLocation)
                        .filter(Boolean),
                    ),
                  ].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
                <select
                  className="filter-select"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  aria-label="Filter by availability"
                >
                  <option value="">Any availability</option>
                  <option value="6">Within 6 hours</option>
                  <option value="24">Within 24 hours</option>
                  <option value="48">Within 48 hours</option>
                </select>
              </div>
            </div>
            {error && (
              <div className="error-banner" role="alert">
                <span>{error}</span>
                <button type="button" aria-label="Dismiss error" onClick={() => setError("")}>
                  <X size={16} />
                </button>
              </div>
            )}
            {listings.length ? (
              <div className="food-grid">
                {listings.map((item, i) => (
                  <FoodCard
                    key={item._id}
                    listing={item}
                    index={i}
                    onClick={() => openListing(item)}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">
                  <Utensils size={24} />
                </div>
                <h3>No food found just yet</h3>
                <p>
                  Try a different search or check back soon for new community
                  listings.
                </p>
                {category !== "All food" && (
                  <button
                    className="text-button"
                    onClick={() => setCategory("All food")}
                  >
                    Clear filters <ArrowRight size={14} />
                  </button>
                )}
              </div>
            )}
          </main>
        </>
      )}
    </>
  );
}
