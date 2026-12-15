import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../../services/api";
import "../Dashboard/dashboard.css";
import "../Dashboard/dashboardTheme.css";
import "./profile.css";
import "./profileTheme.css";
import AppTopbar from "../Navbar/AppTopbar";
import ProfileConnectionsModal from "./ProfileConnectionsModal";
import ProfileEditModal from "./ProfileEditModal";
import ProfileHeroCard from "./ProfileHeroCard";
import ProfileImagePreviewModal from "./ProfileImagePreviewModal";
import ProfilePostsSection from "./ProfilePostsSection";
import ImageCropModal from "../Profile Img crop/ImageCropModal";
import CircleLoader from "../Loader/CircleLoader";
import {
  getCurrentUserId,
  getInitials,
  getRelativePostTime,
  renderAvatar,
} from "../../utils/userHelpers";
import { logoutUser } from "../../utils/session";
import { useToast } from "../Toast/ToastContext";

const Profile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [user, setUser] = useState(null);
  const [viewer, setViewer] = useState(null);
  const [following, setFollowing] = useState([]);
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [connectionsOpen, setConnectionsOpen] = useState(false);
  const [connectionsTitle, setConnectionsTitle] = useState("");
  const [connections, setConnections] = useState([]);
  const [now, setNow] = useState(Date.now());
  const [pendingCoverImage, setPendingCoverImage] = useState(null);
  const [pendingProfileImage, setPendingProfileImage] = useState(null);
  const [profileDraft, setProfileDraft] = useState({
    name: "",
    role: "",
    location: "",
    bio: "",
    skillsText: "",
    profileImage: "",
  });
  const [profileFormOpen, setProfileFormOpen] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isProfileImageOpen, setIsProfileImageOpen] = useState(false);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [isConnectionsLoading, setIsConnectionsLoading] = useState(false);

  const currentUserId = getCurrentUserId();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsProfileLoading(true);
        const [profileRes, currentUserRes] = await Promise.all([
          API.get(`/users/${id}`),
          currentUserId
            ? API.get(`/users/${currentUserId}`)
            : Promise.resolve(null),
        ]);

        setUser(profileRes.data);
        setViewer(currentUserRes?.data || null);
        setProfileDraft({
          name: profileRes.data.name || "",
          role: profileRes.data.role || "",
          location: profileRes.data.location || "",
          bio: profileRes.data.bio || "",
          skillsText: Array.isArray(profileRes.data.skills)
            ? profileRes.data.skills.join(", ")
            : "",
          profileImage: profileRes.data.profileImage || "",
        });
        setFollowing(currentUserRes?.data?.following || []);
      } finally {
        setIsProfileLoading(false);
      }
    };

    fetchData();
  }, [id, currentUserId]);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 40000);

    return () => clearInterval(timer);
  }, []);

  if (isProfileLoading || !user) {
    return <CircleLoader fullScreen size="lg" label="Loading profile..." />;
  }

  const isOwnProfile = currentUserId === user._id;
  const hasBio = Boolean(user.bio && user.bio.trim());
  const userSkills = Array.isArray(user.skills) ? user.skills : [];

  const handleLogout = () => {
    logoutUser(navigate);
  };

  const handleShareProfile = async () => {
    const shareUrl = `${window.location.origin}/profile/${user._id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Profile link copied!", "success");
    } catch {
      showToast(shareUrl, "info");
    }
  };

  const handleToggleFollow = async () => {
    try {
      const res = await API.patch(`/users/${id}/follow`, {});
      const isCurrentlyFollowing = following.includes(id);
      setFollowing(res.data.following || []);
      setUser((prevUser) =>
        prevUser
          ? {
              ...prevUser,
              followerCount: isCurrentlyFollowing
                ? Math.max((prevUser.followerCount || 1) - 1, 0)
                : (prevUser.followerCount || 0) + 1,
            }
          : prevUser,
      );
    } catch (err) {
      showToast(err.response?.data?.message || "Follow failed", "error");
    }
  };

  const handleSearch = async (value) => {
    setSearch(value);

    if (!value.trim()) {
      setUsers([]);
      return;
    }

    try {
      const userRes = await API.get(`/users/search?search=${value}`);
      setUsers(userRes.data);
    } catch (err) {
      console.log(err);
    }
  };

  const toggleFollow = async (userId) => {
    try {
      const res = await API.patch(`/users/${userId}/follow`, {});
      setFollowing(res.data.following || []);
    } catch (err) {
      showToast(err.response?.data?.message || "Follow failed", "error");
      console.error(err);
    }
  };

  const nextPage = () => {
    navigate("/dashboard");
  };

  const openConnections = async (type) => {
    try {
      setConnectionsTitle(type === "followers" ? "Followers" : "Following");
      setConnections([]);
      setConnectionsOpen(true);
      setIsConnectionsLoading(true);
      const res = await API.get(`/users/${id}/${type}`);
      setConnections(res.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to load list", "error");
    } finally {
      setIsConnectionsLoading(false);
    }
  };

  const handleCoverImageChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please choose an image file", "warning");
      return;
    }

    setPendingCoverImage(file);
    event.target.value = "";
  };

  const handleOpenProfileForm = () => {
    setProfileDraft({
      name: user?.name || "",
      role: user?.role || "",
      location: user?.location || "",
      bio: user?.bio || "",
      skillsText: Array.isArray(user?.skills) ? user.skills.join(", ") : "",
      profileImage: user?.profileImage || "",
    });
    setProfileFormOpen(true);
  };

  const handleProfileDraftChange = (event) => {
    const { name, value } = event.target;
    setProfileDraft((prevDraft) => ({
      ...prevDraft,
      [name]: value,
    }));
  };

  const handleProfileImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please choose an image file", "warning");
      return;
    }

    setPendingProfileImage(file);
    event.target.value = "";
  };

  const handleSaveProfile = async () => {
    try {
      setIsSavingProfile(true);
      const skills = (profileDraft.skillsText || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await API.patch(`/users/${user._id}/profile`, {
        ...profileDraft,
        skills,
      });
      setUser((prevUser) =>
        prevUser
          ? {
              ...prevUser,
              ...res.data.user,
            }
          : prevUser,
      );
      setProfileFormOpen(false);
      showToast("Profile updated!", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to update profile", "error");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const profilePosts = (user.jobs || []).map((job) => ({
    ...job,
    postedBy:
      job.postedBy && typeof job.postedBy === "object" && job.postedBy._id
        ? job.postedBy
        : {
            _id: user._id,
            name: user.name,
            profileImage: user.profileImage || "",
          },
  }));
  const repostLookup = (user.jobs || []).reduce((lookup, job) => {
    const sourceId = job.repostOf?._id?.toString();
    const repostId = job._id?.toString();

    if (sourceId && repostId && job.postedBy?._id?.toString() === currentUserId) {
      lookup[sourceId] = repostId;
    }

    return lookup;
  }, {});

  return (
    <div className="dashboard-page profile-page">
      {pendingCoverImage ? (
        <ImageCropModal
          file={pendingCoverImage}
          aspectRatio={16 / 6}
          title="Crop cover image"
          outputWidth={1600}
          outputHeight={600}
          confirmLabel="Use cover"
          onCancel={() => setPendingCoverImage(null)}
          onConfirm={async (coverImage) => {
            try {
              await API.patch(`/users/${user._id}/cover-image`, { coverImage });
              setUser((prevUser) =>
                prevUser
                  ? {
                      ...prevUser,
                      coverImage,
                    }
                  : prevUser,
              );
              setPendingCoverImage(null);
            } catch (err) {
              showToast(
                err.response?.data?.message || "Unable to update cover image",
                "error",
              );
            }
          }}
        />
      ) : null}
      {pendingProfileImage ? (
        <ImageCropModal
          file={pendingProfileImage}
          aspectRatio={1}
          title="Crop profile photo"
          outputWidth={500}
          outputHeight={500}
          confirmLabel="Use photo"
          onCancel={() => setPendingProfileImage(null)}
          onConfirm={(profileImage) => {
            setProfileDraft((prevDraft) => ({
              ...prevDraft,
              profileImage,
            }));
            setPendingProfileImage(null);
          }}
        />
      ) : null}
      {profileFormOpen && !pendingProfileImage ? (
        <ProfileEditModal
          profileDraft={profileDraft}
          getInitials={getInitials}
          onClose={() => setProfileFormOpen(false)}
          onProfileImageChange={handleProfileImageChange}
          onProfileDraftChange={handleProfileDraftChange}
          onSaveProfile={handleSaveProfile}
          isSavingProfile={isSavingProfile}
        />
      ) : null}
      <AppTopbar
        onBrandClick={nextPage}
        search={search}
        onSearchChange={handleSearch}
        users={users}
        currentUserId={currentUserId}
        currentUser={user?._id === currentUserId ? user : null}
        followingIds={following}
        onToggleFollow={toggleFollow}
        onUserSelect={(userId) => navigate(`/profile/${userId}`)}
        onLogout={handleLogout}
      />
      <ProfileHeroCard
        user={user}
        currentUserId={currentUserId}
        following={following}
        postsCount={profilePosts.length}
        renderAvatar={renderAvatar}
        onToggleFollow={handleToggleFollow}
        onMessage={() => navigate(`/messages/${user._id}`)}
        onOpenFollowers={() => openConnections("followers")}
        onOpenFollowing={() => openConnections("following")}
        onCoverImageChange={handleCoverImageChange}
        onEditProfileClick={handleOpenProfileForm}
        onShareProfile={handleShareProfile}
        onProfileImagePreview={() => setIsProfileImageOpen(true)}
      />

      <div className="dashboard-main">
        <div className="profile-shell">
          <div className="profile-grid">
            <div className="profile-left-column">
              <div className="profile-card">
                <h2 className="profile-section-label">About</h2>
                {hasBio ? (
                  <p className="profile-about-copy">{user.bio}</p>
                ) : (
                  <div className="profile-empty-box">
                    <p>
                      {isOwnProfile
                        ? "Share a short summary about your background and goals."
                        : "No bio added yet."}
                    </p>
                    {isOwnProfile ? (
                      <button
                        type="button"
                        className="profile-btn-outlined"
                        onClick={handleOpenProfileForm}
                      >
                        Add bio
                      </button>
                    ) : null}
                  </div>
                )}
              </div>

              <div className="profile-card">
                <h2 className="profile-section-label">Skills</h2>
                {userSkills.length ? (
                  <div className="profile-skills-list">
                    {userSkills.map((skill, idx) => (
                      <span key={`${skill}-${idx}`} className="profile-skill-pill">
                        {skill}
                      </span>
                    ))}
                    {isOwnProfile ? (
                      <button
                        type="button"
                        className="profile-skill-add-btn"
                        onClick={handleOpenProfileForm}
                      >
                        + Add
                      </button>
                    ) : null}
                  </div>
                ) : (
                  <div className="profile-empty-box">
                    <p>
                      {isOwnProfile
                        ? "Highlight your top tools and strengths."
                        : "No skills added yet."}
                    </p>
                    {isOwnProfile ? (
                      <button
                        type="button"
                        className="profile-skill-add-btn"
                        onClick={handleOpenProfileForm}
                      >
                        + Add
                      </button>
                    ) : null}
                  </div>
                )}
              </div>
            </div>

            <ProfilePostsSection
              profilePosts={profilePosts}
              user={user}
              viewer={viewer}
              currentUserId={currentUserId}
              now={now}
              renderAvatar={renderAvatar}
              getRelativePostTime={getRelativePostTime}
              onOpenProfile={(userId) => navigate(`/profile/${userId}`)}
              onOpenPost={(postId) => navigate(`/dashboard?post=${postId}`)}
              onCreatePost={() => navigate("/dashboard")}
              followingIds={following}
              onToggleFollow={toggleFollow}
              isFollowingProfile={following.includes(user._id)}
              onToggleProfileFollow={handleToggleFollow}
              onMessageUser={(userId) => navigate(`/messages/${userId}`)}
              repostLookup={repostLookup}
            />
          </div>
        </div>
      </div>
      {isProfileImageOpen ? (
        <ProfileImagePreviewModal
          user={user}
          getInitials={getInitials}
          onClose={() => setIsProfileImageOpen(false)}
        />
      ) : null}
      {connectionsOpen ? (
        <ProfileConnectionsModal
          connectionsTitle={connectionsTitle}
          connections={connections}
          isLoading={isConnectionsLoading}
          renderAvatar={renderAvatar}
          onClose={() => setConnectionsOpen(false)}
          onOpenProfile={(userId) => {
            setConnectionsOpen(false);
            navigate(`/profile/${userId}`);
          }}
        />
      ) : null}
    </div>
  );
};

export default Profile;
