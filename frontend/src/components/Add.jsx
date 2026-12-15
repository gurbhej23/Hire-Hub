import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Globe,
  Image as ImageIcon,
  Pencil,
  Plus,
  Smile,
  Trash2,
  Video,
  X,
} from "lucide-react";
import API from "../services/api";
import { getInitials } from "../utils/userHelpers";
import { useToast } from "./Toast/ToastContext";
import "../App.css";
import "./addPostModal.css";

const QUICK_EMOJIS = [
  "😀",
  "🎉",
  "🚀",
  "💼",
  "🔥",
  "👏",
  "💡",
  "✅",
  "❤️",
  "🙌",
  "💪",
  "✨",
  "📌",
  "🤝",
  "🎯",
  "😍",
];

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const compressImageDataUrl = async (file, maxWidth = 1280, quality = 0.82) => {
  const rawUrl = await readFileAsDataUrl(file);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const width = Math.round(img.width * scale);
      const height = Math.round(img.height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(rawUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => resolve(rawUrl);
    img.src = rawUrl;
  });
};

const AddJob = ({
  onJobAdded,
  onCreateJob,
  editJob,
  onUpdate,
  currentUser,
  onOpenProfile,
}) => {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    title: "",
    company: "HireHub",
    location: "Online",
    description: "",
    mediaUrl: "",
    mediaType: "",
  });

  // 2-step media post flow: null | "editor" | "share"
  const [modalStep, setModalStep] = useState(null);
  const [mediaItems, setMediaItems] = useState([]);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const photoInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const addMorePhotoInputRef = useRef(null);

  useEffect(() => {
    if (editJob) {
      setForm({
        title: editJob.title,
        company: editJob.company || "HireHub",
        location: editJob.location || "Online",
        description: editJob.description || "",
        mediaUrl: editJob.mediaUrl || "",
        mediaType: editJob.mediaType || "",
      });
    }
  }, [editJob]);

  useEffect(() => {
    if (!modalStep) return undefined;

    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    const previousBodyOverscroll = document.body.style.overscrollBehavior;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";

    return () => {
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.overflow = previousBodyOverflow;
      document.body.style.overscrollBehavior = previousBodyOverscroll;
    };
  }, [modalStep]);

  const handleCloseModal = () => {
    setModalStep(null);
    setShowEmojiPicker(false);
  };

  const handleCancelModal = () => {
    resetComposer();
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const resetComposer = () => {
    setForm({
      title: "",
      company: "HireHub",
      location: "Online",
      description: "",
      mediaUrl: "",
      mediaType: "",
    });
    setMediaItems([]);
    setActiveMediaIndex(0);
    setModalStep(null);
    setShowEmojiPicker(false);
  };

  const submitPost = async (payloadForm) => {
    try {
      setIsSubmitting(true);
      if (editJob) {
        await onUpdate(payloadForm);
      } else if (onCreateJob) {
        await onCreateJob(payloadForm);
      } else {
        const res = await API.post("/jobs", payloadForm);
        onJobAdded(res.data);
      }
      resetComposer();
    } catch (err) {
      showToast(
        err.response?.data?.message || err.message || "Unable to create post",
        "error"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitPost(form);
  };

  const handleModalPost = async () => {
    if (!form.title.trim() && mediaItems.length === 0) {
      showToast("Please write something or attach media.", "warning");
      return;
    }

    const activeMedia = mediaItems[0];
    const payload = {
      ...form,
      title: form.title.trim() || "Shared a post",
      mediaUrl: activeMedia ? activeMedia.url : form.mediaUrl,
      mediaType: activeMedia ? activeMedia.type : form.mediaType,
      mediaGallery: mediaItems,
    };
    await submitPost(payload);
  };

  const handleSelectPhoto = async (e, append = false) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;

    const validImages = files.filter((f) => f.type.startsWith("image/"));
    if (!validImages.length) {
      showToast("Please select a photo file.", "warning");
      return;
    }

    const loaded = await Promise.all(
      validImages.map(async (file) => ({
        url: await compressImageDataUrl(file),
        type: "image",
      }))
    );

    setMediaItems((prev) => {
      const next = append ? [...prev, ...loaded] : loaded;
      setActiveMediaIndex(append ? prev.length : 0);
      return next;
    });
    setModalStep("editor");
  };

  const handleSelectVideo = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      showToast("Please select a video file.", "warning");
      return;
    }

    const url = await readFileAsDataUrl(file);
    setMediaItems([{ url, type: "video" }]);
    setActiveMediaIndex(0);
    setModalStep("editor");
  };

  const handleDeleteActiveMedia = () => {
    setMediaItems((prev) => {
      const next = prev.filter((_, idx) => idx !== activeMediaIndex);
      if (next.length === 0) {
        setModalStep(null);
        setActiveMediaIndex(0);
      } else {
        setActiveMediaIndex((idx) => Math.min(idx, next.length - 1));
      }
      return next;
    });
  };

  const handleInsertEmoji = (emoji) => {
    setForm((prev) => ({
      ...prev,
      title: `${prev.title}${emoji}`,
    }));
    setShowEmojiPicker(false);
  };

  const activeMedia = mediaItems[activeMediaIndex] || null;

  return (
    <>
      <div className="container">
        <form onSubmit={handleSubmit}>
          <div className="add-post-row">
            <button
              type="button"
              className="add-post-avatar-button"
              onClick={() => onOpenProfile?.(currentUser?._id)}
              aria-label="Open your profile"
            >
              {currentUser?.profileImage ? (
                <img
                  src={currentUser.profileImage}
                  alt={currentUser?.name || "User"}
                  className="add-post-avatar"
                />
              ) : (
                <div className="add-post-avatar add-post-avatar-fallback">
                  {getInitials(currentUser?.name || "User")}
                </div>
              )}
            </button>
            <input
              className="add-post-input"
              name="title"
              placeholder="What do you want to post?"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="add-post-actions-bar">
            <div className="add-post-media-triggers">
              <button
                type="button"
                className="add-post-media-pill add-post-media-pill--video"
                onClick={() => videoInputRef.current?.click()}
              >
                <Video size={17} />
                <span>Video</span>
              </button>
              <button
                type="button"
                className="add-post-media-pill add-post-media-pill--photo"
                onClick={() => photoInputRef.current?.click()}
              >
                <ImageIcon size={17} />
                <span>Photo</span>
              </button>
            </div>

            <button type="submit" disabled={isSubmitting}>
              {editJob ? "Update Post" : "Post"}
            </button>
          </div>

          <input
            ref={videoInputRef}
            className="add-post-hidden-input"
            type="file"
            accept="video/*"
            onChange={handleSelectVideo}
          />
          <input
            ref={photoInputRef}
            className="add-post-hidden-input"
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => handleSelectPhoto(e, false)}
          />
          <input
            ref={addMorePhotoInputRef}
            className="add-post-hidden-input"
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => handleSelectPhoto(e, true)}
          />
        </form>
      </div>

      {/* Step 1: Media Editor Modal */}
      {modalStep === "editor" && (
        <div className="post-flow-backdrop">
          <div
            className="post-flow-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Edit media"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="post-flow-header">
              <h3>Editor</h3>
              <button
                type="button"
                className="post-flow-close"
                onClick={handleCloseModal}
                aria-label="Close editor"
              >
                <X size={18} />
              </button>
            </div>

            <div className="post-editor-body">
              {activeMedia ? (
                <div className="post-editor-stage">
                  {activeMedia.type === "image" ? (
                    <img src={activeMedia.url} alt="Selected preview" />
                  ) : (
                    <video src={activeMedia.url} controls />
                  )}
                  <button
                    type="button"
                    className="post-editor-trash-btn"
                    onClick={handleDeleteActiveMedia}
                    title="Delete"
                    aria-label="Delete selected media"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ) : null}

              <div className="post-editor-thumbs">
                {mediaItems.map((item, idx) => (
                  <button
                    key={`${item.type}-${idx}`}
                    type="button"
                    className={`post-editor-thumb ${
                      idx === activeMediaIndex ? "is-active" : ""
                    }`}
                    onClick={() => setActiveMediaIndex(idx)}
                  >
                    {item.type === "image" ? (
                      <img src={item.url} alt={`Media ${idx + 1}`} />
                    ) : (
                      <video src={item.url} />
                    )}
                  </button>
                ))}

                {activeMedia?.type !== "video" && (
                  <button
                    type="button"
                    className="post-editor-add-circle"
                    onClick={() => addMorePhotoInputRef.current?.click()}
                    title="Add more photos"
                    aria-label="Add more photos"
                  >
                    <Plus size={22} />
                  </button>
                )}
              </div>
            </div>

            <div className="post-flow-footer">
              <button
                type="button"
                className="post-flow-secondary-btn"
                onClick={handleCancelModal}
              >
                Cancel
              </button>
              <button
                type="button"
                className="post-flow-primary-btn"
                onClick={() => setModalStep("share")}
              >
                <span>Next</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Share Your Thoughts Modal */}
      {modalStep === "share" && (
        <div className="post-flow-backdrop">
          <div
            className="post-flow-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Share your thoughts"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="post-flow-header">
              <h3>Create a post</h3>
              <button
                type="button"
                className="post-flow-close"
                onClick={handleCloseModal}
                aria-label="Close post composer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="post-share-body">
              <div className="post-share-user">
                {currentUser?.profileImage ? (
                  <img
                    src={currentUser.profileImage}
                    alt={currentUser?.name || "User"}
                    className="post-share-avatar"
                  />
                ) : (
                  <div className="post-share-avatar post-share-avatar-fallback">
                    {getInitials(currentUser?.name || "User")}
                  </div>
                )}
                <div className="post-share-user-meta">
                  <strong>{currentUser?.name || "HireHub Member"}</strong>
                  <span className="post-share-audience">
                    <Globe size={12} />
                    <span>Post to Anyone</span>
                  </span>
                </div>
              </div>

              <textarea
                className="post-share-textarea"
                name="title"
                placeholder="Share your thoughts ..."
                value={form.title}
                onChange={handleChange}
                autoFocus
              />

              {activeMedia ? (
                <div className="post-share-media-box">
                  {activeMedia.type === "image" ? (
                    <img src={activeMedia.url} alt="Post attachment" />
                  ) : (
                    <video src={activeMedia.url} controls />
                  )}
                  <div className="post-share-media-overlay-actions">
                    <button
                      type="button"
                      className="post-share-media-icon-btn"
                      onClick={() => setModalStep("editor")}
                      title="Edit media"
                      aria-label="Edit media"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="post-share-media-icon-btn"
                      onClick={handleDeleteActiveMedia}
                      title="Remove media"
                      aria-label="Remove media"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  {mediaItems.length > 1 ? (
                    <>
                      <button
                        type="button"
                        className="post-carousel-btn post-carousel-btn--prev"
                        onClick={() =>
                          setActiveMediaIndex((prev) =>
                            prev <= 0 ? mediaItems.length - 1 : prev - 1
                          )
                        }
                        aria-label="Previous image"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        type="button"
                        className="post-carousel-btn post-carousel-btn--next"
                        onClick={() =>
                          setActiveMediaIndex((prev) =>
                            prev >= mediaItems.length - 1 ? 0 : prev + 1
                          )
                        }
                        aria-label="Next image"
                      >
                        <ChevronRight size={18} />
                      </button>
                      <span className="post-carousel-counter">
                        {activeMediaIndex + 1} / {mediaItems.length}
                      </span>
                    </>
                  ) : null}
                </div>
              ) : null}

              <div className="post-share-tools">
                <button
                  type="button"
                  className="post-emoji-trigger"
                  onClick={() => setShowEmojiPicker((prev) => !prev)}
                  title="Add emoji"
                  aria-label="Add emoji"
                >
                  <Smile size={19} />
                </button>

                {showEmojiPicker && (
                  <div className="post-emoji-popover">
                    {QUICK_EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        className="post-emoji-item"
                        onClick={() => handleInsertEmoji(emoji)}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="post-flow-footer">
              <button
                type="button"
                className="post-flow-secondary-btn"
                onClick={() => setModalStep("editor")}
              >
                Back
              </button>
              <button
                type="button"
                className="post-flow-primary-btn"
                onClick={handleModalPost}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Posting..." : editJob ? "Update Post" : "Post"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AddJob;
