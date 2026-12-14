import { ChevronLeft } from "lucide-react";

const MessagesPanelHeader = ({
  selectedUser,
  now,
  typingUserId,
  navigate,
  renderAvatar,
  isUserOnline,
  formatPresenceText,
}) => (
  <div className="messages-panel-header">
    <div className="messages-panel-header-left">
      <button
        type="button"
        className="messages-back-button"
        onClick={() => navigate("/messages")}
        aria-label="Back to conversations"
      >
        <ChevronLeft size={20} />
      </button>
      <div className="messages-user-presence">
        {renderAvatar(
          selectedUser.name,
          selectedUser.profileImage,
          "messages-avatar"
        )}
        <span
          className={`messages-status-dot ${
            isUserOnline(selectedUser) ? "is-online" : ""
          }`}
        />
      </div>
      <div className="active-shell">
        <div className="messages-thread-name">{selectedUser.name}</div>
        <div className="messages-header-meta">
          <span>
            {selectedUser.role || selectedUser.jobTitle || "HireHub member"}
          </span>
          <span aria-hidden="true">·</span>
          <span
            className={
              typingUserId === selectedUser._id ? "messages-typing-status" : ""
            }
          >
            {formatPresenceText(
              selectedUser,
              now,
              typingUserId === selectedUser._id
            )}
          </span>
        </div>
      </div>
    </div>

    <button
      type="button"
      className="messages-view-profile-btn"
      onClick={() => navigate(`/profile/${selectedUser._id}`)}
    >
      View profile
    </button>
  </div>
);

export default MessagesPanelHeader;
