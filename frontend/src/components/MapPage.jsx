import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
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

export function MapPage({ listings, selectedId, onSelect, onOpen }) {
  const available = listings.filter(
    (item) => item.status === "available" && Number(item.availableQuantity) > 0,
  );
  const explicitlySelected = available.find((item) => item._id === selectedId);
  const selected = explicitlySelected || available[0];
  const lat = Number(selected?.latitude) || 28.367;
  const lon = Number(selected?.longitude) || 77.315;
  // Multiple listings can share the form's starter coordinates. Spread
  // only those duplicate points into a small geographic grid so each pin can
  // be selected; listings with distinct saved coordinates stay exact.
  const coordinateKey = (item) =>
    `${Number(item.latitude) || 28.367},${Number(item.longitude) || 77.315}`;
  // `Map` is also a lucide-react icon imported above, so use the native
  // constructor explicitly for grouping listings by coordinates.
  const groups = new globalThis.Map();
  available.forEach((item) =>
    groups.set(coordinateKey(item), [
      ...(groups.get(coordinateKey(item)) || []),
      item,
    ]),
  );
  const adjustedCoordinates = new globalThis.Map();
  groups.forEach((group) => {
    const cols = Math.ceil(Math.sqrt(group.length));
    const rows = Math.ceil(group.length / cols);
    group.forEach((item, index) => {
      const baseLat = Number(item.latitude) || 28.367;
      const baseLon = Number(item.longitude) || 77.315;
      const row = Math.floor(index / cols),
        col = index % cols;
      adjustedCoordinates.set(item._id, {
        lat: baseLat + (row - (rows - 1) / 2) * 0.002,
        lon: baseLon + (col - (cols - 1) / 2) * 0.0025,
      });
    });
  });
  const selectedPoint = adjustedCoordinates.get(selected?._id) || { lat, lon };
  const allPoints = [...adjustedCoordinates.values()];
  const allBounds = allPoints.length
    ? {
        west: Math.min(...allPoints.map((point) => point.lon)),
        south: Math.min(...allPoints.map((point) => point.lat)),
        east: Math.max(...allPoints.map((point) => point.lon)),
        north: Math.max(...allPoints.map((point) => point.lat)),
      }
    : { west: lon, south: lat, east: lon, north: lat };
  const allLonPadding = Math.max((allBounds.east - allBounds.west) * 0.15, 0.006);
  const allLatPadding = Math.max((allBounds.north - allBounds.south) * 0.15, 0.006);
  const mapBounds = explicitlySelected
    ? {
        west: selectedPoint.lon - 0.018,
        south: selectedPoint.lat - 0.014,
        east: selectedPoint.lon + 0.018,
        north: selectedPoint.lat + 0.014,
      }
    : {
        west: allBounds.west - allLonPadding,
        south: allBounds.south - allLatPadding,
        east: allBounds.east + allLonPadding,
        north: allBounds.north + allLatPadding,
      };
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${mapBounds.west}%2C${mapBounds.south}%2C${mapBounds.east}%2C${mapBounds.north}&layer=mapnik`;
  const place = (item) => {
    const coordinates = adjustedCoordinates.get(item._id) || {
      lat: 28.367,
      lon: 77.315,
    };
    return {
      left: ((coordinates.lon - mapBounds.west) / (mapBounds.east - mapBounds.west)) * 100,
      top: ((mapBounds.north - coordinates.lat) / (mapBounds.north - mapBounds.south)) * 100,
    };
  };
  const colors = [
    "#e8794f",
    "#6d9b4f",
    "#5c8ac4",
    "#b77ac2",
    "#d3a442",
    "#4d9d99",
    "#d46c83",
  ];
  return (
    <div className="map-layout">
      <section className="map-list-panel">
        <div className="subsection-heading">
          <div>
            <p>Select a listing to preview its pickup point.</p>
          </div>
          <span className="map-result-count">{available.length}</span>
        </div>
        {available.map((item, index) => (
          <button
            className={`map-listing ${selected?._id === item._id ? "map-listing-active" : ""}`}
            key={item._id}
            onClick={() => onSelect(item)}
          >
            <span
              className="map-pin"
              style={{ "--marker-color": colors[index % colors.length] }}
            >
              <MapPin size={15} />
            </span>
            <span>
              <strong>{item.name}</strong>
              <small>{item.pickupLocation}</small>
              <small>
                {item.availableQuantity} {item.unit || "portions"} available
              </small>
            </span>
          </button>
        ))}
        {!available.length && (
          <div className="map-empty">
            No active pickup locations to show yet.
          </div>
        )}
      </section>
      <section className="map-view-panel">
        {selected ? (
          <>
            <div className="map-frame map-canvas">
              <iframe
                title="OpenStreetMap pickup locations"
                src={mapUrl}
                loading="eager"
              />
              <div className="map-world">
                {available.map((item, index) => {
                  const point = place(item);
                  const inView =
                    point.left >= -5 &&
                    point.left <= 105 &&
                    point.top >= -5 &&
                    point.top <= 105;
                  return (
                    inView && (
                      <button
                        key={item._id}
                        className={`map-marker ${selected._id === item._id ? "map-marker-selected" : ""}`}
                        style={{
                          left: `${point.left}%`,
                          top: `${point.top}%`,
                          "--marker-color": colors[index % colors.length],
                        }}
                        onClick={() => onSelect(item)}
                        aria-label={`Show ${item.name} at ${item.pickupLocation}`}
                      >
                        <MapPin
                          size={23}
                          fill="currentColor"
                          stroke="white"
                          strokeWidth={2.4}
                        />
                        <span className="map-marker-popup">
                          <strong>{item.name}</strong>
                          <small>{item.pickupLocation}</small>
                          <small>
                            {item.availableQuantity} {item.unit || "portions"}{" "}
                            available
                          </small>
                        </span>
                      </button>
                    )
                  );
                })}
              </div>
              <span className="map-overlay-label">
                <MapPin size={14} /> Pickup locations
              </span>
              <a
                className="map-attribution"
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noreferrer"
              >
                © OpenStreetMap contributors
              </a>
            </div>
            <div className="map-selected-summary">
              <div>
                <span className="eyebrow section-eyebrow">SELECTED PICKUP</span>
                <h3>{selected.name}</h3>
                <p>
                  <MapPin size={14} />
                  {selected.pickupLocation}
                </p>
              </div>
              <button
                className="button button-primary"
                onClick={() => onOpen(selected)}
              >
                View food <ArrowRight size={15} />
              </button>
            </div>
          </>
        ) : (
          <div className="empty-state map-empty-state">
            <div className="empty-icon">
              <MapPin size={24} />
            </div>
            <h3>No pickup locations yet</h3>
            <p>New food listings with a pickup point will appear here.</p>
          </div>
        )}
      </section>
    </div>
  );
}
