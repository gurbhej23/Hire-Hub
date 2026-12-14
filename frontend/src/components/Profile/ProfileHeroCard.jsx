import {
  Camera,
  MapPin,
  MessageSquareMore,
  Pencil,
  Share2,
  UserPlus,
  UserRoundCheck,
} from "lucide-react";
import ProfileConnectionsStats from "./ProfileConnectionsStats";

const ProfileHeroCard = ({
  user,
  currentUserId,
  following,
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

  return (
    <div className="profile-hero">
      <div
        className="profile-cover"
        style={
          user.coverImage
            ? { backgroundImage: `url(${user.coverImage})` }
            : undefined
        }
      >
        {isOwnProfile ? (
          <label className="profile-cover-edit" htmlFor="profile-cover-input">
            <Camera size={16} />
            <span>Change cover</span>
            <input
              id="profile-cover-input"
              type="file"
              accept="image/*"
              onChange={onCoverImageChange}
            />
          </label>
        ) : null}
      </div>

      <div className="profile-hero-body">
        <div className="profile-avatar-wrap">
          <button
            type="button"
            className="profile-avatar-button"
            onClick={onProfileImagePreview}
            aria-label="View profile photo"
          >
            {renderAvatar(
              user.name,
              user.profileImage,
              user.profileImage
                ? "profile-avatar"
                : "profile-avatar profile-avatar-fallback"
            )}
          </button>

          <div className="profile-msg">
            {isOwnProfile ? (
              <>
                <button
                  type="button"
                  className="profile-btn-primary"
                  onClick={onEditProfileClick}
                >
                  <Pencil size={16} />
                  <span>Edit profile</span>
                </button>
                <button
                  type="button"
                  className="profile-btn-outlined"
                  onClick={onShareProfile}
                >
                  <Share2 size={16} />
                  <span>Share profile</span>
                </button>
              </>
            ) : currentUserId ? (
              <>
                <button
                  type="button"
                  className={
                    isFollowing
                      ? "profile-btn-outlined"
                      : "profile-btn-primary"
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
                  className="profile-btn-outlined"
                  onClick={onMessage}
                >
                  <MessageSquareMore size={16} />
                  <span>Message</span>
                </button>
              </>
            ) : null}
          </div>
        </div>

        <div className="profile-hero-content">
          <h1 className="profile-hero-name">{user.name}</h1>
          <p className="profile-hero-title">
            {user.role || "HireHub member"}
          </p>

          <div className="profile-hero-meta-row">
            {user.location ? (
              <span className="profile-hero-location">
                <MapPin size={15} />
                <span>{user.location}</span>
              </span>
            ) : null}

            <ProfileConnectionsStats
              followerCount={user.followerCount}
              followingCount={user.followingCount}
              onOpenFollowers={onOpenFollowers}
              onOpenFollowing={onOpenFollowing}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileHeroCard;
