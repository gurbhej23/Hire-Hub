import { Briefcase, Camera, MapPin, User, X } from "lucide-react";
import { useModalScrollLock } from "../../utils/useModalScrollLock";

const ProfileEditModal = ({
  profileDraft,
  getInitials,
  onClose,
  onProfileImageChange,
  onProfileDraftChange,
  onSaveProfile,
  isSavingProfile,
}) => {
  useModalScrollLock(true);

  return (
    <div className="profile-modal-backdrop">
    <div
      className="profile-modal profile-about-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Edit Profile"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="profile-modal-header">
        <div className="profile-modal-title-group">
          <span className="profile-modal-icon">
            <User size={18} />
          </span>
          <div>
            <h2>Edit Profile</h2>
            <p>Update your public HireHub identity and bio</p>
          </div>
        </div>
        <button
          type="button"
          className="profile-modal-close-btn"
          onClick={onClose}
          aria-label="Close edit profile"
        >
          <X size={18} />
        </button>
      </div>

      <div className="profile-about-editor">
        <div className="profile-photo-editor">
          {profileDraft.profileImage ? (
            <img
              src={profileDraft.profileImage}
              alt={profileDraft.name || "Profile"}
              className="profile-photo-preview"
            />
          ) : (
            <div className="profile-photo-preview profile-avatar-fallback">
              {getInitials(profileDraft.name || "User")}
            </div>
          )}
          <div className="profile-photo-meta">
            <strong>Profile photo</strong>
            <span>JPG or PNG · Recommended 500×500</span>
            <label className="profile-photo-upload">
              <Camera size={14} />
              <span>Change profile photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={onProfileImageChange}
              />
            </label>
          </div>
        </div>

        <label className="profile-field">
          <span>Full name</span>
          <div className="profile-input-wrap">
            <User size={16} className="profile-input-icon" />
            <input
              type="text"
              name="name"
              className="profile-about-input"
              value={profileDraft.name}
              onChange={onProfileDraftChange}
              placeholder="Your full name"
            />
          </div>
        </label>

        <div className="profile-field-row">
          <label className="profile-field">
            <span>Professional title</span>
            <div className="profile-input-wrap">
              <Briefcase size={16} className="profile-input-icon" />
              <input
                type="text"
                name="role"
                className="profile-about-input"
                value={profileDraft.role}
                onChange={onProfileDraftChange}
                placeholder="Frontend Developer"
              />
            </div>
          </label>

          <label className="profile-field">
            <span>City</span>
            <div className="profile-input-wrap">
              <MapPin size={16} className="profile-input-icon" />
              <input
                type="text"
                name="location"
                className="profile-about-input"
                value={profileDraft.location}
                onChange={onProfileDraftChange}
                placeholder="Jaipur"
              />
            </div>
          </label>
        </div>

        <label className="profile-field">
          <span>Skills (comma separated)</span>
          <input
            type="text"
            name="skillsText"
            className="profile-about-input profile-about-input--plain"
            value={profileDraft.skillsText || ""}
            onChange={onProfileDraftChange}
            placeholder="React, Node.js, TypeScript"
          />
        </label>

        <label className="profile-field">
          <span>About</span>
          <textarea
            className="profile-about-textarea"
            name="bio"
            value={profileDraft.bio}
            onChange={onProfileDraftChange}
            placeholder="Write a short summary about your experience and goals..."
            rows={4}
          />
        </label>
      </div>

      <div className="profile-about-actions">
        <button
          type="button"
          className="profile-about-cancel"
          onClick={onClose}
        >
          Cancel
        </button>
        <button
          type="button"
          className="profile-about-save"
          onClick={onSaveProfile}
          disabled={isSavingProfile}
        >
          {isSavingProfile ? "Saving..." : "Save Profile"}
        </button>
      </div>
    </div>
  </div>
  );
};

export default ProfileEditModal;
