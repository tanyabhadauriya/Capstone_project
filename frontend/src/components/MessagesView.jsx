import { MessageCircle, Trash2 } from "lucide-react";

export function MessagesView({ messages, busy, onRead, onDelete }) {
  return (
    <div className="messages-list">
      {messages.length ? (
        messages.map((message) => (
          <article
            className={`message-card ${message.read ? "" : "message-unread"}`}
            key={message._id}
          >
            <span className="message-icon">
              <MessageCircle size={17} />
            </span>
            <div>
              <div className="message-title-row">
                <h3>{message.title}</h3>
                {!message.read && <span className="unread-pill">New</span>}
              </div>
              <p>{message.body}</p>
              <small>{new Date(message.createdAt).toLocaleString()}</small>
            </div>
            <div className="message-actions">
              {!message.read && (
                <button
                  className="text-button"
                  disabled={busy}
                  onClick={() => onRead(message)}
                >
                  Mark read
                </button>
              )}
              <button
                className="text-button message-delete"
                disabled={busy}
                onClick={() => onDelete(message)}
                aria-label={`Delete message: ${message.title}`}
              >
                <Trash2 size={13} /> Delete
              </button>
            </div>
          </article>
        ))
      ) : (
        <div className="empty-state panel-empty">
          <div className="empty-icon">
            <MessageCircle size={24} />
          </div>
          <h3>You’re all caught up</h3>
          <p>Request updates and FoodShare messages will show up here.</p>
        </div>
      )}
    </div>
  );
}
