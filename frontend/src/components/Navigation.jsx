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
import { initials } from "../utils.js";

export const sidebarGroups = [
  [
    { id: "dashboard", label: "Dashboard", icon: Home },
    { id: "discover", label: "Browse Food", icon: Search },
    { id: "add", label: "Add Surplus Food", icon: Plus },
    { id: "my-food", label: "My Listings", icon: List },
  ],
  [
    { id: "requests", label: "My Requests", icon: Inbox },
    { id: "collection", label: "Collection Status", icon: Truck },
    { id: "map", label: "Map", icon: Map },
    { id: "messages", label: "Messages", icon: MessageCircle },
  ],
  [
    { id: "admin", label: "Admin Panel", icon: Settings, admin: true },
    { id: "profile", label: "Profile", icon: Users },
    { id: "logout", label: "Logout", icon: LogOut, logout: true },
  ],
];
export function Sidebar({ page, user, open, activeRequests, unread, onSelect }) {
  return (
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <div className="sidebar-user">
        <span className="sidebar-avatar">
          {initials(user?.name || "Food Share")}
        </span>
        <span>
          <strong>{user?.name || "Welcome!"}</strong>
          <small>{user?.role || "Community member"}</small>
        </span>
      </div>
      {sidebarGroups.map((group, i) => (
        <nav
          className="sidebar-group"
          key={i}
          aria-label={`FoodShare navigation ${i + 1}`}
        >
          {group
            .filter((item) => !item.admin || user?.role === "admin")
            .map((item) => (
              <button
                key={item.id}
                className={`sidebar-link ${page === item.id ? "selected" : ""} ${item.logout ? "logout-link" : ""}`}
                onClick={() => onSelect(item.id)}
              >
                <item.icon size={17} />
                <span>{item.label}</span>
                {item.id === "requests" && activeRequests > 0 && (
                  <b className="sidebar-badge">{activeRequests}</b>
                )}
                {item.id === "messages" && unread > 0 && (
                  <b className="sidebar-badge message-badge">{unread}</b>
                )}
              </button>
            ))}
        </nav>
      ))}
      <div className="sidebar-promise">
        <span>
          <Leaf size={15} />
        </span>
        <p>
          Good food deserves
          <br />a second home.
        </p>
      </div>
    </aside>
  );
}
