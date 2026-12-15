import { useState } from "react";

const DashboardSuggestedPeople = ({
  suggestedUsers = [],
  following = [],
  renderAvatar,
  onOpenProfile,
  onToggleFollow,
}) => {
  const [showAll, setShowAll] = useState(false);
  const hasMore = suggestedUsers.length > 5;
  const visibleUsers = showAll ? suggestedUsers : suggestedUsers.slice(0, 5);

  const handleSeeAllClick = () => {
    if (hasMore) {
      setShowAll((prev) => !prev);
      return;
    }

    const searchInput = document.querySelector(".navbar .search-input");
    if (searchInput) {
      searchInput.focus();
    }
  };

  return (
    <div className="jobList-flex dashboard-suggestions-card">
      <div className="dashboard-section-header is-editorial-header">
        <div className="suggested-header-decor" aria-hidden="true" />
        <span className="suggested-kicker">SUGGESTED PEOPLE</span>
        <h2>Grow your network</h2>
        <p>Discover new members you may want to connect with.</p>
      </div>

      {suggestedUsers.length === 0 ? (
        <div className="dashboard-empty">No new people to suggest right now</div>
      ) : (
        <>
          <div className="suggested-users-list">
            {visibleUsers.map((person) => {
              const isFollowed = following.includes(person._id);
              return (
                <div
                  key={`suggested-${person._id}`}
                  className="suggested-user-item"
                >
                  <button
                    type="button"
                    className="suggested-user-profile"
                    onClick={() => onOpenProfile(person._id)}
                  >
                    {renderAvatar(
                      person.name || "Unknown",
                      person.profileImage,
                      person.profileImage
                        ? "suggested-arch-avatar"
                        : "suggested-arch-avatar suggested-arch-fallback"
                    )}
                    <div className="suggested-user-copy">
                      <div className="suggested-user-name">
                        {person.name || "Unknown"}
                      </div>
                      <div className="suggested-user-meta">
                        {person.role || person.jobTitle || "HireHub member"}
                      </div>
                    </div>
                  </button>
                  <div className="suggested-user-actions">
                    <button
                      type="button"
                      className={`suggested-follow-btn ${
                        isFollowed ? "is-following" : ""
                      }`}
                      onClick={() => onToggleFollow(person._id)}
                    >
                      {isFollowed ? "Following" : "Follow"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="suggested-footer">
            <button
              type="button"
              className="suggested-see-all-btn"
              onClick={handleSeeAllClick}
            >
              {hasMore && showAll
                ? "Show fewer suggestions"
                : "See all suggestions →"}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardSuggestedPeople;
