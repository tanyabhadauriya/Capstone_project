const statusLabels = {
  pending: "Awaiting provider",
  accepted: "Pickup accepted",
  rejected: "Request declined",
  collected: "Collected",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function StatusBadge({ status }) {
  return (
    <span className={`status-label status-label-${status}`}>
      {statusLabels[status] || status}
    </span>
  );
}
