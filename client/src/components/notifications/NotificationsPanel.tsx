import { useMemo, useState } from "react";
import type { Notification } from "../../types";
import { TeamBadge } from "../common/TeamBadge";
export function NotificationsPanel({
  notifications,
  onMarkAllRead,
}: {
  notifications: Notification[];
  onMarkAllRead: () => void;
}) {
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const visible = useMemo(
    () => notifications.filter((n) => filter === "all" || n.unread),
    [notifications, filter],
  );
  return (
    <aside className="notifications-panel">
      <div className="notifications-heading">
        <h2>Notifications</h2>
        <button type="button" onClick={onMarkAllRead}>
          Mark all read
        </button>
      </div>
      <div className="notification-tabs">
        <button
          className={filter === "all" ? "active" : ""}
          onClick={() => setFilter("all")}
          type="button"
          aria-pressed={filter === "all"}
        >
          All <span>{notifications.length}</span>
        </button>
        <button
          className={filter === "unread" ? "active" : ""}
          onClick={() => setFilter("unread")}
          type="button"
          aria-pressed={filter === "unread"}
        >
          Unread <span>{notifications.filter((n) => n.unread).length}</span>
        </button>
      </div>
      <div className="notification-list">
        {visible.map((item) => (
          <article
            className={`notification-item ${item.unread ? "unread" : ""}`}
            key={item.id}
          >
            <TeamBadge code={item.teamCode} />
            <div className="notification-content">
              <div className="notification-title">
                <b>{item.title}</b>
                {item.unread && <i />}
              </div>
              <p>{item.description}</p>
              {item.details && item.details.length > 0 && (
                <>
                  <small>Field changes</small>
                  <div className="notification-details">
                    {item.details.map((detail) => (
                      <div key={detail.label}>
                        <span>{detail.label}</span>
                        <b>{detail.value}</b>
                      </div>
                    ))}
                  </div>
                </>
              )}
              <small>{item.time}</small>
            </div>
          </article>
        ))}
        {visible.length === 0 && (
          <p className="empty-state">
            {filter === "unread"
              ? "No unread notifications."
              : "No notifications."}
          </p>
        )}
      </div>
    </aside>
  );
}
