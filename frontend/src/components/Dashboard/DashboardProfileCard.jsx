import { Bookmark, EyeOff } from "lucide-react";

const DashboardProfileCard = ({
  currentUser,
  currentUserName,
  followerCount,
  followingCount,
  savedCount = 0,
  hiddenCount = 0,
  onOpenFollowers,
  onOpenFollowing,
  onOpenSavedPosts = () => {},
  onOpenHiddenPosts = () => {},
  renderAvatar,
  onOpenProfile,
}) => (
  <div className="dashboard-left-stack">
    <div className="nav-profile-card is-editorial-dark">
      <div className="dashboard-profile-decor" aria-hidden="true" />

      <div className="dashboard-profile-editorial-body">
        {currentUser ? (
          <button
            type="button"
            className="navbar-profile-button"
            onClick={() => onOpenProfile(currentUser._id)}
          >
            {renderAvatar(
              currentUserName,
              currentUser.profileImage,
              currentUser.profileImage
                ? "navbar-profile-avatar"
                : "navbar-profile-avatar navbar-profile-fallback"
            )}
          </button>
        ) : null}

        <h1 className="dashboard-editorial-name">{currentUserName}</h1>
        <p className="navbar-profile-description">
          {(currentUser?.role || "HireHub member").toUpperCase()}
        </p>

        <div className="dash-profile">
          <button
            type="button"
            className="profile-count-card"
            onClick={onOpenFollowers}
          >
            <span className="profile-count-number">{followerCount || 0}</span>
            <span className="profile-count-label">Followers</span>
          </button>
          <button
            type="button"
            className="profile-count-card"
            onClick={onOpenFollowing}
          >
            <span className="profile-count-number">{followingCount || 0}</span>
            <span className="profile-count-label">Following</span>
          </button>
        </div>
      </div>
    </div>

    <div className="dashboard-profile-card-actions">
      <button
        type="button"
        className="dashboard-hidden-posts-btn"
        onClick={onOpenSavedPosts}
      >
        <Bookmark size={16} />
        <span>Saved items</span>
        {savedCount > 0 ? (
          <span className="dashboard-hidden-count">{savedCount}</span>
        ) : null}
      </button>
      <button
        type="button"
        className="dashboard-hidden-posts-btn"
        onClick={onOpenHiddenPosts}
      >
        <EyeOff size={16} />
        <span>Hidden posts</span>
        {hiddenCount > 0 ? (
          <span className="dashboard-hidden-count">{hiddenCount}</span>
        ) : null}
      </button>
    </div>
  </div>
);

export default DashboardProfileCard;
