import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  X,
} from "lucide-react";
import API from "../../services/api";
import { getInitials } from "../../utils/userHelpers";
import "./register.css";
import ImageCropModal from "../Profile Img crop/ImageCropModal";
import { useToast } from "../Toast/ToastContext";

const Register = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    profileImage: "",
  });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingProfileImage, setPendingProfileImage] = useState(null);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];

    if (!file) {
      setForm((prev) => ({ ...prev, profileImage: "" }));
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Please choose an image smaller than 10MB.");
      return;
    }

    setError("");
    setPendingProfileImage(file);
  };

  const handleRemoveImage = () => {
    setForm((prev) => ({ ...prev, profileImage: "" }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const res = await API.post("/auth/register", form);
      if (res && res.data) {
        showToast("Registered successfully! Please login.", "success");
        navigate("/login");
      }
    } catch (err) {
      setError(
        err.userMessage ||
          err.response?.data?.message ||
          "Registration failed. Try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {pendingProfileImage ? (
        <ImageCropModal
          file={pendingProfileImage}
          aspectRatio={1}
          title="Crop profile photo"
          outputWidth={320}
          outputHeight={320}
          confirmLabel="Use photo"
          onCancel={() => {
            setPendingProfileImage(null);
            if (fileInputRef.current) {
              fileInputRef.current.value = "";
            }
          }}
          onConfirm={(croppedImage) => {
            setForm((prev) => ({
              ...prev,
              profileImage: croppedImage,
            }));
            setPendingProfileImage(null);
            setError("");
          }}
        />
      ) : null}

      <div className="register-page-shell">
        <div className="register-content">
          <div className="register-card">
            <aside
              className="register-brand-panel"
              aria-label="HireHub onboarding overview"
            >
              <div className="register-brand-top">
                <div className="register-brand-badge">
                  <span className="register-brand-icon">
                    <Briefcase size={18} />
                  </span>
                  <span className="register-brand-name">HireHub</span>
                </div>
                <h1 className="register-brand-headline">
                  Build your profile and start hiring smarter.
                </h1>
                <p className="register-brand-subtext">
                  Create your HireHub identity to showcase your experience,
                  explore verified roles, and connect directly with teams.
                </p>
              </div>

              <div className="register-preview-card" aria-hidden="true">
                <div className="register-preview-avatar">
                  {form.profileImage ? (
                    <img src={form.profileImage} alt="" />
                  ) : (
                    <span>{getInitials(form.name)}</span>
                  )}
                </div>
                <div className="register-preview-info">
                  <strong>{form.name.trim() || "Your Full Name"}</strong>
                  <span>{form.email.trim() || "you@company.com"}</span>
                </div>
                <span className="register-preview-pill">Member</span>
              </div>

              <ul className="register-highlights">
                <li>
                  <CheckCircle2 size={16} />
                  <span>Instant profile &amp; resume presence</span>
                </li>
                <li>
                  <CheckCircle2 size={16} />
                  <span>Direct messaging with hiring teams</span>
                </li>
                <li>
                  <CheckCircle2 size={16} />
                  <span>Curated job recommendations</span>
                </li>
              </ul>
            </aside>

            <section className="register-form-panel">
              <div className="register-form-header">
                <span className="register-eyebrow">Get started</span>
                <h2>Create your account</h2>
                <p>Join HireHub in seconds — it&apos;s free.</p>
              </div>

              {error && (
                <div className="register-error" role="alert">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              <form className="register-form" onSubmit={handleSubmit}>
                <div className="register-avatar-row">
                  <button
                    type="button"
                    className="register-avatar-trigger"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Upload profile photo"
                  >
                    {form.profileImage ? (
                      <img
                        src={form.profileImage}
                        alt="Profile preview"
                        className="register-avatar-image"
                      />
                    ) : (
                      <span className="register-avatar-fallback">
                        {getInitials(form.name)}
                      </span>
                    )}
                    <span className="register-avatar-badge">
                      <Camera size={14} />
                    </span>
                  </button>

                  <div className="register-avatar-meta">
                    <span className="register-avatar-title">Profile photo</span>
                    <span className="register-avatar-hint">
                      Optional · JPG or PNG up to 10MB
                    </span>
                    <div className="register-avatar-actions">
                      <button
                        type="button"
                        className="register-upload-btn"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {form.profileImage ? "Change photo" : "Upload photo"}
                      </button>
                      {form.profileImage && (
                        <button
                          type="button"
                          className="register-remove-btn"
                          onClick={handleRemoveImage}
                        >
                          <X size={14} />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="register-file-hidden"
                    onChange={handleImageChange}
                  />
                </div>

                <div className="register-field">
                  <label htmlFor="register-name">Full name</label>
                  <div className="register-input-wrap">
                    <User size={17} className="register-input-icon" />
                    <input
                      id="register-name"
                      type="text"
                      name="name"
                      placeholder="Alex Morgan"
                      value={form.name}
                      onChange={handleChange}
                      autoComplete="name"
                      required
                    />
                  </div>
                </div>

                <div className="register-field">
                  <label htmlFor="register-email">Email address</label>
                  <div className="register-input-wrap">
                    <Mail size={17} className="register-input-icon" />
                    <input
                      id="register-email"
                      type="email"
                      name="email"
                      placeholder="you@company.com"
                      value={form.email}
                      onChange={handleChange}
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                <div className="register-field">
                  <label htmlFor="register-password">Password</label>
                  <div className="register-input-wrap">
                    <Lock size={17} className="register-input-icon" />
                    <input
                      id="register-password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Create a strong password"
                      value={form.password}
                      onChange={handleChange}
                      autoComplete="new-password"
                      required
                    />
                    <button
                      type="button"
                      className="register-password-toggle"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="register-submit-btn"
                  disabled={isSubmitting}
                >
                  <span>
                    {isSubmitting ? "Creating account..." : "Create account"}
                  </span>
                  {!isSubmitting && <ArrowRight size={17} />}
                </button>
              </form>

              <div className="register-footer">
                <span>Already have an account?</span>
                <Link className="register-login-link" to="/login">
                  Sign in
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
};

export default Register;
