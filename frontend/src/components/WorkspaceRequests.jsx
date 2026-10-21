import { ArrowRight, PackageCheck } from "lucide-react";
import { CollectionView } from "./CommunityViews.jsx";
import { RequestRow } from "./RequestRow.jsx";

export function WorkspaceRequests({ page, requests, user, busy, act, request, token, setNotice, setPage }) {
  const updateStatus = (item, status) => act(async () => {
    await request(
      `/api/requests/${item._id}/status`,
      { method: "PATCH", body: JSON.stringify({ status }) },
      token,
    );
    setNotice(page === "collection" ? `Pickup marked ${status}.` : `Request ${status}.`);
  });

  if (page === "collection") {
    return (
      <CollectionView
        requests={requests.filter((item) => ["accepted", "collected", "completed"].includes(item.status))}
        user={user}
        busy={busy}
        onStatus={updateStatus}
      />
    );
  }

  return (
    <div className="request-list">
      {requests.length ? requests.map((item) => (
        <RequestRow
          key={item._id}
          item={item}
          user={user}
          onStatus={(status) => updateStatus(item, status)}
          busy={busy}
        />
      )) : (
        <div className="empty-state panel-empty">
          <div className="empty-icon"><PackageCheck size={24} /></div>
          <h3>No requests yet</h3>
          <p>New food requests and their progress will show up here.</p>
          <button className="text-button" onClick={() => setPage("discover")}>
            Explore food listings <ArrowRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
