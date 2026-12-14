import { useState } from "react";
import DashboardPostCard from "../Dashboard/DashboardPostCard";

const ProfilePostsSection = ({
  profilePosts,
  user,
  viewer,
  currentUserId,
  now,
  renderAvatar,
  getRelativePostTime,
  onOpenProfile,
  onOpenPost = () => {},
  onCreatePost = () => {},
  followingIds = [],
  onToggleFollow = () => {},
  onMessageUser = () => {},
  repostLookup = {},
}) => {
  const [activeTab, setActiveTab] = useState("posts");
  const isOwnProfile = currentUserId === user?._id;

  const jobPosts = profilePosts.filter(
    (item) =>
      (item.company && item.company !== "HireHub") ||
      (item.location && item.location !== "Online")
  );

  const visibleItems = activeTab === "jobs" ? jobPosts : profilePosts;

  return (
    <div className="profile-card profile-activity-card">
      <div className="profile-activity-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "posts"}
          className={`profile-activity-tab ${
            activeTab === "posts" ? "is-active" : ""
          }`}
          onClick={() => setActiveTab("posts")}
        >
          Posts ({profilePosts.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "jobs"}
          className={`profile-activity-tab ${
            activeTab === "jobs" ? "is-active" : ""
          }`}
          onClick={() => setActiveTab("jobs")}
        >
          Jobs ({jobPosts.length})
        </button>
      </div>

      {visibleItems.length ? (
        <div className="profile-job-list">
          {visibleItems.map((job) => (
            <DashboardPostCard
              key={job._id}
              job={job}
              currentUser={viewer || user}
              currentUserId={currentUserId}
              now={now}
              renderAvatar={renderAvatar}
              getRelativePostTime={getRelativePostTime}
              onOpenProfile={onOpenProfile}
              onToggleFollow={onToggleFollow}
              onMessageUser={onMessageUser}
              followingIds={followingIds}
              repostTargetId={
                repostLookup[(job.repostOf?._id || job._id)?.toString()] || ""
              }
              onOpenPost={onOpenPost}
              showOwnerActions={false}
            />
          ))}
        </div>
      ) : (
        <div className="profile-activity-empty">
          <p>
            {activeTab === "jobs"
              ? "No job posts shared yet."
              : "No posts shared yet."}
          </p>
          {isOwnProfile ? (
            <button
              type="button"
              className="profile-btn-primary"
              onClick={onCreatePost}
            >
              Create a post
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default ProfilePostsSection;
