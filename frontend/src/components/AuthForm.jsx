import { ArrowRight, Heart, Leaf, Search } from "lucide-react";
import { useState } from "react";

export function AuthForm({ mode, setMode, onSubmit, error, busy }) {
  const [role, setRole] = useState("receiver");
  return (
    <form
      className="auth-form"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        onSubmit({
          name: f.get("name"),
          email: f.get("email"),
          password: f.get("password"),
          role,
        });
      }}
    >
      <div className="modal-eyebrow">
        <span className="brand-mark">
          <Leaf size={17} />
        </span>{" "}
        GOOD FOOD, GOOD PEOPLE
      </div>
      <h2>{mode === "login" ? "Welcome back." : "Come on in."}</h2>
      <p className="form-intro">
        {mode === "login"
          ? "Let’s keep good things moving."
          : "Join a community that shares a little more."}
      </p>
      {mode === "register" && (
        <>
          <label className="field-label">
            Your name
            <input
              name="name"
              placeholder="e.g. Maya Patel"
              required
              maxLength="80"
            />
          </label>
          <div className="field-label">
            I’d like to…
            <div className="role-options">
              <button
                type="button"
                className={
                  role === "receiver" ? "role-option active" : "role-option"
                }
                onClick={() => setRole("receiver")}
              >
                <Search size={16} />
                Find food
              </button>
              <button
                type="button"
                className={
                  role === "provider" ? "role-option active" : "role-option"
                }
                onClick={() => setRole("provider")}
              >
                <Heart size={16} />
                Share food
              </button>
            </div>
          </div>
        </>
      )}
      <label className="field-label">
        Email address
        <input
          name="email"
          type="email"
          placeholder="you@example.com"
          required
          autoComplete="email"
        />
      </label>
      <label className="field-label">
        Password
        <input
          name="password"
          type="password"
          placeholder={
            mode === "register" ? "At least 8 characters" : "Your password"
          }
          required
          minLength={mode === "register" ? 8 : undefined}
          autoComplete={
            mode === "register" ? "new-password" : "current-password"
          }
        />
      </label>
      {error && <div className="form-error">{error}</div>}
      <button className="button button-dark full-button" disabled={busy}>
        {busy
          ? "One moment…"
          : mode === "login"
            ? "Log in to FoodShare"
            : "Create my account"}{" "}
        <ArrowRight size={16} />
      </button>
      <p className="form-switch">
        {mode === "login"
          ? "New around here?"
          : "Already part of the community?"}{" "}
        <button
          type="button"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
        >
          {mode === "login" ? "Create an account" : "Log in"}
        </button>
      </p>
    </form>
  );
}
