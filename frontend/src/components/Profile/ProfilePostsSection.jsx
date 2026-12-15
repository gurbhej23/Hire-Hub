import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Globe,
  Link2,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Repeat2,
  ThumbsUp,
} from "lucide-react";
import DashboardPostCard from "../Dashboard/DashboardPostCard";
import { useToast } from "../Toast/ToastContext";

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i;
const DOC_EXT_RE = /\.(pdf|doc|docx|ppt|pptx|xls|xlsx|txt|csv)(\?.*)?$/i;

const getPostMediaItems = (post) => {
  const source = post?.repostOf || post;
  if (!source) return [];

  if (Array.isArray(source.mediaGallery) && source.mediaGallery.length > 0) {
    return source.mediaGallery.filter((item) => item?.url);
  }

  if (source.mediaUrl) {
    return [{ url: source.mediaUrl, type: source.mediaType || "image" }];
  }

  if (source.documentUrl) {
    return [{ url: source.documentUrl, type: "document" }];
  }

  return [];
};

const isVideoMedia = (item) =>
  item?.type === "video" || VIDEO_EXT_RE.test(item?.url || "");

const isDocumentMedia = (item) =>
  item?.type === "document" || DOC_EXT_RE.test(item?.url || "");

const isImageMedia = (item) => !isVideoMedia(item) && !isDocumentMedia(item);

const ProfilePostsSection = ({
  profilePosts = [],
  user,
  viewer,
  currentUserId,
  now,
  renderAvatar,
  getRelativePostTime,
  onOpenProfile = () => {},
  onOpenPost = () => {},
  onCreatePost = () => {},
  followingIds = [],
  onToggleFollow = () => {},
  isFollowingProfile = false,
  onToggleProfileFollow = () => {},
  onMessageUser = () => {},
  repostLookup = {},
}) => {
  const [activeFilter, setActiveFilter] = useState("posts");
  const [showAllPosts, setShowAllPosts] = useState(false);
  const [openMenuId, setOpenMenuId] = useState("");
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const trackRef = useRef(null);
  const menuWrapRef = useRef(null);
  const { showToast } = useToast();

  const isOwnProfile = currentUserId === user?._id;
  const followerCount = user?.followers?.length || 0;
  const followerLabel = `${followerCount} ${
    followerCount === 1 ? "follower" : "followers"
  }`;

  const filterDefinitions = useMemo(() => {
    const allFilters = [
      {
        key: "posts",
        label: "Posts",
        items: profilePosts,
      },
      {
        key: "comments",
        label: "Comments",
        items: profilePosts.filter((post) => {
          const target = post.repostOf || post;
          return (target.comments || []).length > 0;
        }),
      },
      {
        key: "videos",
        label: "Videos",
        items: profilePosts.filter((post) =>
          getPostMediaItems(post).some(isVideoMedia)
        ),
      },
      {
        key: "images",
        label: "Images",
        items: profilePosts.filter((post) =>
          getPostMediaItems(post).some(isImageMedia)
        ),
      },
      {
        key: "documents",
        label: "Documents",
        items: profilePosts.filter((post) =>
          getPostMediaItems(post).some(isDocumentMedia)
        ),
      },
    ];

    return allFilters.filter((filter) => filter.items.length > 0);
  }, [profilePosts]);

  const activeFilterObj =
    filterDefinitions.find((filter) => filter.key === activeFilter) ||
    filterDefinitions[0] || { key: "posts", label: "Posts", items: [] };

  const visibleItems = activeFilterObj.items;

  useEffect(() => {
    if (
      filterDefinitions.length > 0 &&
      !filterDefinitions.some((filter) => filter.key === activeFilter)
    ) {
      setActiveFilter(filterDefinitions[0].key);
    }
  }, [activeFilter, filterDefinitions]);

  useEffect(() => {
    setShowAllPosts(false);
    setOpenMenuId("");
  }, [user?._id]);

  const updateScrollButtons = useCallback(() => {
    const el = trackRef.current;
    if (!el) {
      setCanScrollPrev(false);
      setCanScrollNext(false);
      return;
    }

    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollPrev(el.scrollLeft > 4);
    setCanScrollNext(maxScroll > 4 && el.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    if (trackRef.current) {
      trackRef.current.scrollLeft = 0;
    }
    const rafId = requestAnimationFrame(updateScrollButtons);
    window.addEventListener("resize", updateScrollButtons);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateScrollButtons);
    };
  }, [activeFilterObj.key, visibleItems.length, showAllPosts, updateScrollButtons]);

  useEffect(() => {
    if (!openMenuId) return undefined;

    const handleOutside = (event) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(event.target)) {
        setOpenMenuId("");
      }
    };
    const handleEsc = (event) => {
      if (event.key === "Escape") {
        setOpenMenuId("");
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [openMenuId]);

  const scrollCarouselByCard = (direction) => {
    const el = trackRef.current;
    if (!el) return;

    const firstCard = el.querySelector(".profile-activity-slide");
    const step = firstCard ? firstCard.offsetWidth + 14 : el.clientWidth * 0.85;
    el.scrollBy({
      left: direction * step,
      behavior: "smooth",
    });
  };

  const handleCopyPostLink = async (postId) => {
    const url = `${window.location.origin}/dashboard?post=${postId}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast("Post link copied!", "success");
    } catch {
      showToast("Could not copy link", "error");
    }
    setOpenMenuId("");
  };

  return (
    <section
      className="profile-card profile-activity-card"
      aria-label="Activity"
    >
      <div className="profile-activity-header">
        <div className="profile-activity-heading">
          <h2>Activity</h2>
          <p className="profile-activity-followers">{followerLabel}</p>
        </div>

        {isOwnProfile ? (
          <button
            type="button"
            className="profile-activity-action-btn"
            onClick={onCreatePost}
          >
            Create a post
          </button>
        ) : currentUserId ? (
          <button
            type="button"
            className={`profile-activity-action-btn ${
              isFollowingProfile ? "is-following" : ""
            }`}
            onClick={onToggleProfileFollow}
          >
            {isFollowingProfile ? <Check size={16} /> : <Plus size={16} />}
            <span>{isFollowingProfile ? "Following" : "Follow"}</span>
          </button>
        ) : null}
      </div>

      {filterDefinitions.length > 0 ? (
        <div
          className="profile-activity-filters"
          role="tablist"
          aria-label="Filter activity"
        >
          {filterDefinitions.map((filter) => {
            const isSelected = activeFilterObj.key === filter.key;
            return (
              <button
                key={filter.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`profile-activity-pill ${
                  isSelected ? "is-active" : ""
                }`}
                onClick={() => {
                  setActiveFilter(filter.key);
                  setShowAllPosts(false);
                }}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      ) : null}

      {visibleItems.length === 0 ? (
        <div className="profile-activity-empty">
          <h3>No activity yet</h3>
          <p>
            {isOwnProfile
              ? "Posts, images, and updates you share will appear here."
              : "Posts and updates shared by this member will appear here."}
          </p>
        </div>
      ) : showAllPosts ? (
        <div className="profile-activity-full-wrap">
          <div className="profile-activity-full-bar">
            <button
              type="button"
              className="profile-activity-back-btn"
              onClick={() => setShowAllPosts(false)}
            >
              <ArrowLeft size={16} />
              <span>Back to carousel</span>
            </button>
          </div>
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
        </div>
      ) : (
        <>
          <div className="profile-activity-carousel-wrap">
            {canScrollPrev ? (
              <button
                type="button"
                className="profile-carousel-arrow is-prev"
                aria-label="Previous posts"
                onClick={() => scrollCarouselByCard(-1)}
              >
                <ChevronLeft size={20} />
              </button>
            ) : null}

            <div
              ref={trackRef}
              className="profile-activity-track"
              onScroll={updateScrollButtons}
            >
              {visibleItems.map((job) => {
                const displayJob = job.repostOf || job;
                const actionJob = job.repostOf ? displayJob : job;
                const owner = displayJob.postedBy || user || {};
                const ownerId = owner._id?.toString?.() || user?._id || "";
                const isAuthorViewer = ownerId === currentUserId;
                const authorRole = isAuthorViewer
                  ? viewer?.role || owner.role
                  : owner.role || user?.role;
                const authorLocation = isAuthorViewer
                  ? viewer?.location || owner.location
                  : owner.location || user?.location;
                const roleLine =
                  [authorRole, authorLocation].filter(Boolean).join(" · ") ||
                  "HireHub member";
                const timeText = getRelativePostTime(
                  displayJob.createdAt,
                  now
                );
                const mediaItems = getPostMediaItems(job);
                const primaryMedia = mediaItems[0] || null;
                const likeCount = actionJob.likes?.length || 0;
                const commentCount = actionJob.comments?.length || 0;
                const repostCount = actionJob.reposts?.length || 0;
                const isMenuOpen = openMenuId === job._id;

                return (
                  <article key={job._id} className="profile-activity-slide">
                    <div className="profile-slide-header">
                      <button
                        type="button"
                        className="profile-slide-author"
                        onClick={() => onOpenProfile(ownerId)}
                      >
                        {renderAvatar(
                          owner.name || user?.name || "Member",
                          owner.profileImage || user?.profileImage,
                          "profile-slide-avatar"
                        )}
                        <div className="profile-slide-author-copy">
                          <span className="profile-slide-name">
                            {owner.name || user?.name || "Member"}
                          </span>
                          <span className="profile-slide-role">{roleLine}</span>
                          <span className="profile-slide-meta">
                            <span>{timeText}</span>
                            <span aria-hidden="true">·</span>
                            <Globe size={12} aria-hidden="true" />
                            <span>Public</span>
                          </span>
                        </div>
                      </button>

                      <div
                        className="profile-slide-menu-wrap"
                        ref={isMenuOpen ? menuWrapRef : null}
                      >
                        <button
                          type="button"
                          className="profile-slide-menu-btn"
                          aria-label="Post options"
                          aria-expanded={isMenuOpen}
                          onClick={() =>
                            setOpenMenuId(isMenuOpen ? "" : job._id)
                          }
                        >
                          <MoreHorizontal size={18} />
                        </button>

                        {isMenuOpen ? (
                          <div className="profile-slide-dropdown" role="menu">
                            <button
                              type="button"
                              role="menuitem"
                              className="profile-slide-dropdown-item"
                              onClick={() => {
                                setOpenMenuId("");
                                onOpenPost(job._id);
                              }}
                            >
                              <ExternalLink size={16} />
                              <span>View post</span>
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              className="profile-slide-dropdown-item"
                              onClick={() => handleCopyPostLink(job._id)}
                            >
                              <Link2 size={16} />
                              <span>Copy link</span>
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </div>

                    {displayJob.title ? (
                      <button
                        type="button"
                        className="profile-slide-text-btn"
                        onClick={() => onOpenPost(job._id)}
                      >
                        <p className="profile-slide-text">{displayJob.title}</p>
                      </button>
                    ) : null}

                    {primaryMedia ? (
                      <div
                        className="profile-slide-media"
                        onClick={() => onOpenPost(job._id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            onOpenPost(job._id);
                          }
                        }}
                      >
                        {isVideoMedia(primaryMedia) ? (
                          <video
                            src={primaryMedia.url}
                            controls
                            preload="metadata"
                            onClick={(event) => event.stopPropagation()}
                          />
                        ) : isDocumentMedia(primaryMedia) ? (
                          <div className="profile-slide-doc-preview">
                            <FileText size={28} />
                            <span>Document attachment</span>
                          </div>
                        ) : (
                          <img
                            src={primaryMedia.url}
                            alt={displayJob.title || "Post media"}
                          />
                        )}
                      </div>
                    ) : null}

                    <div className="profile-slide-footer">
                      <span className="profile-slide-stat">
                        <ThumbsUp size={15} aria-hidden="true" />
                        <span>{likeCount}</span>
                      </span>
                      <span className="profile-slide-stat">
                        <MessageSquare size={15} aria-hidden="true" />
                        <span>{commentCount}</span>
                      </span>
                      <span className="profile-slide-stat">
                        <Repeat2 size={15} aria-hidden="true" />
                        <span>{repostCount}</span>
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            {canScrollNext ? (
              <button
                type="button"
                className="profile-carousel-arrow is-next"
                aria-label="Next posts"
                onClick={() => scrollCarouselByCard(1)}
              >
                <ChevronRight size={20} />
              </button>
            ) : null}
          </div>

          <div className="profile-activity-show-all-wrap">
            <button
              type="button"
              className="profile-activity-show-all-btn"
              onClick={() => setShowAllPosts(true)}
            >
              Show all posts →
            </button>
          </div>
        </>
      )}
    </section>
  );
};

export default ProfilePostsSection;
