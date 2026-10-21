import { ArrowRight, Bell, ChevronDown, Leaf, Menu, Search, X } from "lucide-react";
import { initials } from "../utils.js";
import { Sidebar } from "./Navigation.jsx";

export function AppChrome({
  page,
  user,
  messages,
  search,
  setSearch,
  mobileNav,
  setMobileNav,
  activeRequests,
  selectPage,
  setPage,
  setModal,
}) {
  return (
    <>
      <header className="topbar">
        <a
          className="brand"
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            setPage("discover");
          }}
        >
          <span className="brand-mark">
            <Leaf size={21} strokeWidth={2.4} />
          </span>
          <span>
            food<span className="brand-light">share</span>
          </span>
        </a>
        <label className="global-search">
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage("discover");
            }}
            placeholder="Search food, location or category..."
          />
          <kbd>⌘ K</kbd>
        </label>
        <div className="top-actions">
          {user && (
            <button
              className="icon-action"
              aria-label="Messages"
              onClick={() => selectPage("messages")}
            >
              <Bell size={18} />
              {messages.some((message) => !message.read) && (
                <span className="notification-dot" />
              )}
            </button>
          )}
          {user ? (
            <button
              className="avatar-button"
              title={user.name}
              onClick={() => selectPage("profile")}
            >
              <span className="avatar">{initials(user.name)}</span>
              <span className="user-summary">
                <strong>{user.name}</strong>
                <small>{user.role}</small>
              </span>
              <ChevronDown size={15} />
            </button>
          ) : (
            <>
              <button
                className="button button-quiet login-link"
                onClick={() => setModal("login")}
              >
                Log in
              </button>
              <button
                className="button button-primary"
                onClick={() => setModal("register")}
              >
                Join FoodShare <ArrowRight size={15} />
              </button>
            </>
          )}
          <button
            className="mobile-toggle"
            aria-label="Open navigation"
            onClick={() => setMobileNav(!mobileNav)}
          >
            {mobileNav ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <Sidebar
        page={page}
        user={user}
        open={mobileNav}
        activeRequests={activeRequests.length}
        unread={messages.filter((message) => !message.read).length}
        onSelect={selectPage}
      />
      {mobileNav && (
        <button
          className="sidebar-scrim"
          aria-label="Close sidebar"
          onClick={() => setMobileNav(false)}
        />
      )}
    </>
  );
}
