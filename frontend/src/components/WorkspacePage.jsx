import { ArrowRight, Plus, ShieldCheck } from "lucide-react";
import { MapPage } from "./MapPage.jsx";
import { AdminPanel, MessagesView, ProfilePage } from "./CommunityViews.jsx";
import { WorkspaceDashboard } from "./WorkspaceDashboard.jsx";
import { WorkspaceListings, WorkspaceListingForm } from "./WorkspaceListings.jsx";
import { WorkspaceRequests } from "./WorkspaceRequests.jsx";

export function WorkspacePage({
  page,
  pageTitle,
  user,
  stats,
  adminOverview,
  listings,
  mine,
  requests,
  messages,
  selectedMapId,
  setSelectedMapId,
  openListing,
  selectPage,
  setModal,
  setPage,
  setNotice,
  error,
  setError,
  busy,
  token,
  act,
  request,
  createListing,
  signOut,
}) {
  if (page === "discover") return null;

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <div className="eyebrow section-eyebrow">YOUR FOODSHARE SPACE</div>
          <h1>{pageTitle}<span>.</span></h1>
          <p>
            {user
              ? `Good to see you, ${user.name.split(" ")[0]}. Here’s what’s happening in your community.`
              : "Sign in to see your community activity."}
          </p>
        </div>
        {page === "my-food" && (
          <button className="button button-primary" onClick={() => selectPage("add")}>
            <Plus size={17} /> New listing
          </button>
        )}
      </header>

      {error && page !== "add" && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button type="button" aria-label="Dismiss error" onClick={() => setError("")}>×</button>
        </div>
      )}

      {page === "map" ? (
        <MapPage
          listings={listings}
          selectedId={selectedMapId}
          onSelect={(item) => setSelectedMapId(item._id)}
          onOpen={openListing}
        />
      ) : !user ? (
        <SignInPrompt onLogin={() => setModal("login")} />
      ) : (
        <WorkspaceContent
          page={page}
          user={user}
          stats={stats}
          adminOverview={adminOverview}
          listings={listings}
          mine={mine}
          requests={requests}
          messages={messages}
          openListing={openListing}
          selectPage={selectPage}
          setPage={setPage}
          setPageNotice={setNotice}
          error={error}
          busy={busy}
          token={token}
          act={act}
          request={request}
          createListing={createListing}
          signOut={signOut}
          onReadMessage={(message) => act(async () => {
            await request(
              `/api/messages/${message._id}/read`,
              { method: "PATCH", body: JSON.stringify({}) },
              token,
            );
          })}
          onDeleteMessage={(message) => act(async () => {
            await request(`/api/messages/${message._id}`, { method: "DELETE" }, token);
          })}
        />
      )}
    </main>
  );
}

function SignInPrompt({ onLogin }) {
  return (
    <div className="empty-state panel-empty">
      <div className="empty-icon"><ShieldCheck size={24} /></div>
      <h3>Your space is waiting</h3>
      <p>Sign in or create an account to manage food and requests.</p>
      <button className="button button-dark" onClick={onLogin}>
        Log in <ArrowRight size={15} />
      </button>
    </div>
  );
}

function WorkspaceContent(props) {
  const { page, user, adminOverview, messages, signOut, openListing } = props;

  if (page === "dashboard") return <WorkspaceDashboard {...props} />;
  if (page === "my-food") return <WorkspaceListings {...props} />;
  if (page === "requests" || page === "collection") {
    return <WorkspaceRequests {...props} />;
  }
  if (page === "add" && user.role === "provider") {
    return <WorkspaceListingForm {...props} />;
  }
  if (page === "messages") return <MessagesView messages={messages} busy={props.busy} onRead={props.onReadMessage} onDelete={props.onDeleteMessage} />;
  if (page === "profile") return <ProfilePage user={user} signOut={signOut} />;
  if (page === "admin" && user.role === "admin") {
    return <AdminPanel overview={adminOverview} onOpen={openListing} />;
  }
  return null;
}
