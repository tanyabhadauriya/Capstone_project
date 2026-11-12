import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api.js";

const request = apiRequest;

export function useFoodShareApp() {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("foodshare-session"));
    } catch {
      return null;
    }
  });
  const [page, setPage] = useState("discover");
  const [listings, setListings] = useState([]);
  const [mine, setMine] = useState([]);
  const [requests, setRequests] = useState([]);
  const [messages, setMessages] = useState([]);
  const [stats, setStats] = useState({
    listings: 0,
    completedRequests: 0,
    providers: 0,
    receivers: 0,
    foodRedistributed: 0,
  });
  const [adminOverview, setAdminOverview] = useState(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All food");
  const [availability, setAvailability] = useState("");
  const [location, setLocation] = useState("All locations");
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [selectedMapId, setSelectedMapId] = useState(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const token = session?.token;
  const user = session?.user;

  const refresh = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (category !== "All food") params.set("category", category);
      if (availability) params.set("availability", availability);
      if (location !== "All locations") params.set("location", location);
      const [food, impact] = await Promise.all([
        request(`/api/listings?${params}`),
        request("/api/stats"),
      ]);
      setListings(food.listings || []);
      setStats(impact);
      if (token) {
        const mineData = user?.role === "provider"
          ? await request("/api/listings/mine", {}, token)
          : { listings: [] };
        const requestData = await request("/api/requests", {}, token);
        setMine(mineData.listings || []);
        setRequests(requestData.requests || []);
        setMessages((await request("/api/messages", {}, token)).messages || []);
        if (user?.role === "admin")
          setAdminOverview(await request("/api/admin/overview", {}, token));
        else setAdminOverview(null);
      } else {
        setMine([]);
        setRequests([]);
        setMessages([]);
        setAdminOverview(null);
      }
    } catch (e) {
      if (e.status === 401 && token) {
        localStorage.removeItem("foodshare-session");
        setSession(null);
        setError("Your session expired. Please sign in again.");
        return;
      }
      if (!listings.length) setError(e.message);
    }
  }, [token, user?.role, search, category, availability, location]);

  useEffect(() => {
    const id = setTimeout(refresh, 180);
    return () => clearTimeout(id);
  }, [refresh]);

  useEffect(() => {
    if (!notice) return undefined;
    const id = setTimeout(() => setNotice(""), 3600);
    return () => clearTimeout(id);
  }, [notice]);

  const saveSession = (next) => {
    setSession(next);
    localStorage.setItem("foodshare-session", JSON.stringify(next));
    setModal(null);
    setError("");
    setNotice(`Welcome${next.user?.name ? `, ${next.user.name.split(" ")[0]}` : ""}!`);
  };

  const signOut = () => {
    request("/api/auth/logout", { method: "POST" }, token).catch(() => {});
    setSession(null);
    localStorage.removeItem("foodshare-session");
    setPage("discover");
    setNotice("You’ve signed out.");
  };

  const act = async (fn) => {
    setBusy(true);
    setError("");
    try {
      await fn();
      await refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const createListing = (values, { closeModal = false } = {}) => act(async () => {
    await request("/api/listings", {
      method: "POST",
      body: JSON.stringify(values),
    }, token);
    if (closeModal) setModal(null);
    setPage("my-food");
    setNotice("Your food listing is live.");
  });
  const openListing = (listing) => {
    setSelected(listing);
    setModal("listing");
  };
  const activeRequests = requests.filter((r) =>
    ["pending", "accepted", "collected"].includes(r.status),
  );
  const categories = ["All food", "Prepared meals", "Produce", "Bakery", "Dairy", "Packaged"];
  const pageTitle = {
    discover: "Browse food",
    "my-food": "My listings",
    requests: "My requests",
    collection: "Collection status",
    dashboard: "Dashboard",
    add: "Add surplus food",
    map: "Food map",
    messages: "Messages",
    admin: "Admin panel",
    profile: "Profile",
  }[page] || "FoodShare";

  const selectPage = (next) => {
    if (next === "logout") return signOut();
    if (next === "add" && user?.role !== "provider") {
      if (user) setNotice("Use a provider account to add surplus food.");
      else setModal("register");
      return;
    }
    if (next === "my-food" && user?.role !== "provider") {
      setNotice("My Listings is available to provider accounts.");
      return;
    }
    if (["my-food", "requests", "collection", "messages", "profile"].includes(next) && !user) {
      setModal("login");
      return;
    }
    if (next === "admin" && user?.role !== "admin") {
      setNotice("The admin panel is for administrator accounts.");
      return;
    }
    setPage(next);
    setMobileNav(false);
    setError("");
  };

  return {
    page, setPage, listings, mine, requests, messages, stats, adminOverview,
    search, setSearch, category, setCategory, availability, setAvailability,
    location, setLocation, modal, setModal, selected, selectedMapId,
    setSelectedMapId, notice, setNotice, busy, error, setError,
    mobileNav, setMobileNav, token, user, saveSession, signOut, act,
    openListing, createListing, activeRequests, categories, pageTitle, selectPage, request,
  };
}
