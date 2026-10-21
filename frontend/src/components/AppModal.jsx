import { ArrowRight, LogOut, X } from "lucide-react";
import { initials } from "../utils.js";
import { AuthForm, ListingDetails, ListingForm } from "./FoodComponents.jsx";

export function AppModal({
  modal,
  setModal,
  error,
  setError,
  user,
  selected,
  setSelectedMapId,
  setPage,
  setNotice,
  signOut,
  busy,
  token,
  request,
  createListing,
  act,
  saveSession,
}) {
  return (
    <>
      {modal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setModal(null);
              setError("");
            }
          }}
        >
          <div
            className={`modal-card ${modal === "listing" ? "listing-modal" : ""}`}
            role="dialog"
            aria-modal="true"
          >
            <button
              className="modal-close"
              aria-label="Close"
              onClick={() => {
                setModal(null);
                setError("");
              }}
            >
              <X size={18} />
            </button>
            {["login", "register"].includes(modal) && (
              <AuthForm
                mode={modal}
                setMode={setModal}
                busy={busy}
                error={error}
                onSubmit={async (values) =>
                  act(async () => {
                    const data = await request(`/api/auth/${modal}`, {
                      method: "POST",
                      body: JSON.stringify(values),
                    });
                    saveSession(data);
                  })
                }
              />
            )}
            {modal === "add" && (
              <ListingForm
                busy={busy}
                error={error}
                onSubmit={(values) => createListing(values, { closeModal: true })}
              />
            )}
            {modal === "edit" && selected && (
              <ListingForm
                initial={selected}
                busy={busy}
                error={error}
                onSubmit={async (values) =>
                  act(async () => {
                    await request(
                      `/api/listings/${selected._id}`,
                      { method: "PATCH", body: JSON.stringify(values) },
                      token,
                    );
                    setModal(null);
                    setNotice("Your listing was updated.");
                  })
                }
              />
            )}
            {modal === "listing" && selected && (
              <ListingDetails
                listing={selected}
                user={user}
                token={token}
                busy={busy}
                error={error}
                onRequest={async (values) =>
                  act(async () => {
                    await request(
                      "/api/requests",
                      {
                        method: "POST",
                        body: JSON.stringify({
                          ...values,
                          listingId: selected._id,
                        }),
                      },
                      token,
                    );
                    setModal(null);
                    setPage("requests");
                    setNotice("Your request was sent to the provider.");
                  })
                }
                onJoin={() => {
                  setError("");
                  setModal("register");
                }}
                onEdit={() => setModal("edit")}
                onDelete={async () =>
                  act(async () => {
                    await request(
                      `/api/listings/${selected._id}`,
                      { method: "DELETE" },
                      token,
                    );
                    setModal(null);
                    setNotice("Listing removed.");
                  })
                }
                onMap={() => {
                  setSelectedMapId(selected._id);
                  setModal(null);
                  setPage("map");
                }}
              />
            )}
            {modal === "profile" && (
              <div className="profile-modal">
                <span className="avatar profile-avatar">
                  {initials(user?.name)}
                </span>
                <h2>{user?.name}</h2>
                <p>{user?.email}</p>
                <span className="role-pill">{user?.role}</span>
                {user?.role === "admin" && (
                  <button
                    className="button button-outline full-button"
                    onClick={() => {
                      setModal(null);
                      setPage("dashboard");
                    }}
                  >
                    Admin overview <ArrowRight size={15} />
                  </button>
                )}
                <button
                  className="button button-outline full-button"
                  onClick={signOut}
                >
                  <LogOut size={15} /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
