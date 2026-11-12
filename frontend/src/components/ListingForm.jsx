import { ArrowRight, Leaf, Plus } from "lucide-react";
import { useState } from "react";
import { apiRequest as request } from "../api.js";

export function ListingForm({ onSubmit, error, busy, initial }) {
  const [image, setImage] = useState(initial?.imageUrl || "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const uploadImage = async (file) => {
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const form = new FormData();
      form.append("image", file);
      const data = await request(
        "/api/uploads",
        { method: "POST", body: form },
        JSON.parse(localStorage.getItem("foodshare-session"))?.token,
      );
      setImage(data.imageUrl);
    } catch (e) {
      setUploadError(e.message);
    } finally {
      setUploading(false);
    }
  };
  return (
    <form
      className="listing-form"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        onSubmit({
          name: f.get("name"),
          category: f.get("category"),
          quantity: Number(f.get("quantity")),
          unit: f.get("unit"),
          availableUntil: f.get("availableUntil"),
          pickupLocation: f.get("pickupLocation"),
          latitude: Number(f.get("latitude")),
          longitude: Number(f.get("longitude")),
          description: f.get("description"),
          imageUrl: image,
        });
      }}
    >
      <div className="modal-eyebrow">
        <span className="brand-mark">
          <Leaf size={17} />
        </span>{" "}
        PASS THE GOOD ALONG
      </div>
      <h2>{initial ? "Edit your listing." : "Share surplus food."}</h2>
      <p className="form-intro">
        Add the food, pickup details, and map location for your neighbors.
      </p>
      <label className="field-label">
        What are you sharing?
        <input
          name="name"
          defaultValue={initial?.name || ""}
          placeholder="e.g. Fresh veggie lunch bowls"
          required
          maxLength="100"
        />
      </label>
      <div className="form-row">
        <label className="field-label">
          Category
          <select
            name="category"
            defaultValue={initial?.category || "Prepared meals"}
            required
          >
            <option>Prepared meals</option>
            <option>Produce</option>
            <option>Bakery</option>
            <option>Dairy</option>
            <option>Packaged</option>
          </select>
        </label>
        <label className="field-label">
          Quantity
          <input
            name="quantity"
            type="number"
            min="1"
            step="1"
            defaultValue={initial?.quantity || ""}
            placeholder="12"
            required
          />
        </label>
      </div>
      <label className="field-label">
        Unit
        <select name="unit" defaultValue={initial?.unit || "portions"}>
          <option value="portions">Portions</option>
          <option value="boxes">Boxes</option>
          <option value="bags">Bags</option>
          <option value="items">Items</option>
        </select>
      </label>
      <label className="field-label">
        Available until
        <input
          name="availableUntil"
          type="datetime-local"
          min={new Date(Date.now() + 60000).toISOString().slice(0, 16)}
          defaultValue={
            initial?.availableUntil
              ? new Date(initial.availableUntil).toISOString().slice(0, 16)
              : ""
          }
          required
        />
      </label>
      <label className="field-label">
        Pickup location
        <input
          name="pickupLocation"
          defaultValue={initial?.pickupLocation || ""}
          placeholder="Building, street, or neighborhood"
          required
          maxLength="200"
        />
      </label>
      <div className="form-row">
        <label className="field-label">
          Map latitude
          <input
            name="latitude"
            type="number"
            min="-90"
            max="90"
            step="any"
            defaultValue={initial?.latitude ?? 28.367}
            required
          />
        </label>
        <label className="field-label">
          Map longitude
          <input
            name="longitude"
            type="number"
            min="-180"
            max="180"
            step="any"
            defaultValue={initial?.longitude ?? 77.315}
            required
          />
        </label>
      </div>
      <label className="field-label">
        A little more about it <span className="optional">(optional)</span>
        <textarea
          name="description"
          rows="3"
          defaultValue={initial?.description || ""}
          placeholder="Ingredients, best-before notes, pickup details…"
          maxLength="1000"
        />
      </label>
      <label className="image-upload">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => uploadImage(e.target.files?.[0])}
        />
        <span className="upload-icon">
          <Plus size={17} />
        </span>
        <span>
          {uploading
            ? "Uploading photo…"
            : image
              ? "Photo added — click to change"
              : "Add a photo (optional)"}
        </span>
        {image && <img src={image} alt="Food preview" />}
      </label>
      <label className="field-label">
        Or paste an image URL <span className="optional">(optional)</span>
        <small className="image-url-note">When you save, this image is copied to ImageKit.</small>
        <input
          name="imageUrl"
          type="url"
          value={image.startsWith("blob:") ? "" : image}
          onChange={(e) => setImage(e.target.value)}
          placeholder="https://example.com/your-food-photo.jpg"
          maxLength="2000"
        />
      </label>
      {uploadError && <div className="form-error">{uploadError}</div>}
      {error && <div className="form-error">{error}</div>}
      <button
        className="button button-dark full-button"
        disabled={busy || uploading}
      >
        {busy ? "Saving…" : initial ? "Save changes" : "Share this food"}{" "}
        <ArrowRight size={16} />
      </button>
    </form>
  );
}
