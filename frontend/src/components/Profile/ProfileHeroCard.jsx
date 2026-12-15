import {
  Camera,
  MessageSquareMore,
  Pencil,
  Share2,
  UserPlus,
  UserRoundCheck,
} from "lucide-react";

const ProfileHeroCard = ({
  user,
  currentUserId,
  following = [],
  postsCount = 0,
  renderAvatar,
  onToggleFollow,
  onMessage,
  onOpenFollowers,
  onOpenFollowing,
  onCoverImageChange,
  onEditProfileClick,
  onShareProfile,
  onProfileImagePreview,
}) => {
  const isOwnProfile = currentUserId === user._id;
  const isFollowing = following.includes(user._id);

  const nameParts = (user.name || "Member").trim().split(/\s+/);
  const firstName = nameParts[0] || "Member";
  const lastName = nameParts.slice(1).join(" ");

  const kickerText = [
    user.role || "HireHub member",
    user.location || "",
  ]
    .filter(Boolean)
    .join(" · ")
    .toUpperCase();

  const followerCount = user.followerCount ?? user.followers?.length ?? 0;
  const followingCount = user.followingCount ?? user.following?.length ?? 0;

  return (
    <section className="profile-hero-band" aria-label="Profile header">
      <div className="profile-hero-decor-outer" aria-hidden="true">
        <div className="profile-hero-decor-inner" />
      </div>

      <div className="profile-hero-inner">
        <div className="profile-hero-photo-col">
          <button
            type="button"
            className="profile-arch-button"
            onClick={onProfileImagePreview}
            aria-label="View profile photo"
          >
            {renderAvatar(
              user.name,
              user.profileImage,
              user.profileImage
                ? "profile-arch-avatar"
                : "profile-arch-avatar profile-arch-fallback"
            )}
          </button>
        </div>

        <div className="profile-hero-main-col">
          <p className="profile-hero-kicker">{kickerText}</p>
          <h1 className="profile-hero-name">
            <span className="profile-hero-name-line">{firstName}</span>
            {lastName ? (
              <span className="profile-hero-name-line">{lastName}</span>
            ) : null}
          </h1>

          <div className="profile-hero-actions">
            {isOwnProfile ? (
              <>
                <button
                  type="button"
                  className="profile-hero-btn-lime"
                  onClick={onEditProfileClick}
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  className="profile-hero-btn-outline"
                  onClick={onShareProfile}
                >
                  <Share2 size={16} />
                </button>
                <label
                  className="profile-hero-btn-outline"
                  htmlFor="profile-cover-input"
                >
                  <Camera size={16} />
                  <input
                    id="profile-cover-input"
                    type="file"
                    accept="image/*"
                    onChange={onCoverImageChange}
                  />
                </label>
              </>
            ) : currentUserId ? (
              <>
                <button
                  type="button"
                  className={
                    isFollowing
                      ? "profile-hero-btn-outline"
                      : "profile-hero-btn-lime"
                  }
                  onClick={onToggleFollow}
                >
                  {isFollowing ? (
                    <UserRoundCheck size={16} />
                  ) : (
                    <UserPlus size={16} />
                  )}
                  <span>{isFollowing ? "Following" : "Follow"}</span>
                </button>
                <button
                  type="button"
                  className="profile-hero-btn-outline"
                  onClick={onMessage}
                >
                  <MessageSquareMore size={16} />
                  <span>Message</span>
                </button>
              </>
            ) : null}
          </div>
        </div>

        <div className="profile-hero-stats-col">
          <button
            type="button"
            className="profile-hero-stat-btn"
            onClick={onOpenFollowers}
          >
            <span className="profile-hero-stat-num">{followerCount}</span>
            <span className="profile-hero-stat-label">Followers</span>
          </button>
          <button
            type="button"
            className="profile-hero-stat-btn"
            onClick={onOpenFollowing}
          >
            <span className="profile-hero-stat-num">{followingCount}</span>
            <span className="profile-hero-stat-label">Following</span>
          </button>
          <a href="#profile-activity" className="profile-hero-stat-btn">
            <span className="profile-hero-stat-num">{postsCount}</span>
            <span className="profile-hero-stat-label">Posts</span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default ProfileHeroCard;
