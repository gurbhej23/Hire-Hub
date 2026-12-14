const NotificationsHeader = ({
  unreadCount,
  hasNotifications,
  onMarkAllRead,
  onDeleteAll,
}) => (
  <div className="notifications-header">
    <div className="notifications-header-copy">
      <h1>Notifications</h1>
      <p>
        {unreadCount === 0
          ? "You're all caught up"
          : `${unreadCount} unread update${unreadCount === 1 ? "" : "s"}`}
      </p>
    </div>
    <div className="notifications-header-actions">
      <button
        type="button"
        className="notifications-mark-btn"
        onClick={onMarkAllRead}
        disabled={unreadCount === 0}
      >
        Mark all as read
      </button>
      <button
        type="button"
        className="notifications-delete-all-btn"
        onClick={onDeleteAll}
        disabled={!hasNotifications}
      >
        Delete all
      </button>
    </div>
  </div>
);

export default NotificationsHeader;
