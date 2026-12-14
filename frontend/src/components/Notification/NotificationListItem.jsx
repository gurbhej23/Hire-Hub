import { MoreHorizontal } from "lucide-react";

const formatActionText = (actorName, message = "") => {
  const trimmedMessage = message.trim();
  if (!trimmedMessage) return "interacted with your activity";

  if (
    actorName &&
    trimmedMessage.toLowerCase().startsWith(actorName.toLowerCase())
  ) {
    const remainder = trimmedMessage.slice(actorName.length).trim();
    return remainder || trimmedMessage;
  }

  return trimmedMessage;
};

const NotificationListItem = ({
  notification,
  now,
  activeMenuId,
  menuRef,
  renderAvatar,
  getRelativePostTime,
  onOpenNotification,
  onToggleMenu,
  onDeleteNotification,
  onViewProfile,
}) => {
  const actorName = notification.actor?.name || "Someone";
  const actionText = formatActionText(actorName, notification.message);

  return (
    <div
      className={`notification-page-card ${notification.read ? "is-read" : "is-unread"}`}
    >
      <button
        type="button"
        className="notification-page-main"
        onClick={() => onOpenNotification(notification)}
      >
        {renderAvatar(
          actorName,
          notification.actor?.profileImage,
          "notification-page-avatar"
        )}
        <div className="notification-page-copy">
          <div className="notification-page-line">
            <strong className="notification-page-name">{actorName}</strong>{" "}
            <span className="notification-page-action">{actionText}</span>
          </div>
          <div className="notification-page-time">
            {getRelativePostTime(notification.createdAt, now)}
          </div>
        </div>
      </button>

      <div className="notification-page-card-actions">
        {notification.actor?._id ? (
          <button
            type="button"
            className="notification-view-profile-btn"
            onClick={() => onViewProfile(notification.actor._id)}
          >
            View profile
          </button>
        ) : null}

        <div className="notification-page-menu-wrap">
          <button
            type="button"
            className="notification-page-menu-btn"
            onClick={() => onToggleMenu(notification._id)}
            aria-label="Notification actions"
          >
            <MoreHorizontal size={18} />
          </button>
          {activeMenuId === notification._id ? (
            <div
              className="notification-page-menu"
              ref={activeMenuId === notification._id ? menuRef : null}
            >
              <button
                type="button"
                className="is-danger"
                onClick={() => onDeleteNotification(notification._id)}
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => onViewProfile(notification.actor?._id)}
                disabled={!notification.actor?._id}
              >
                View profile
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default NotificationListItem;
