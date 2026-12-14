import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from "lucide-react";
import API from "../../services/api";
import { connectSocket } from "../../services/socket";
import "./login.css";
import jobProfile from "../../assets/job.jpg";

const Login = ({ setUser }) => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const res = await API.post("/auth/login", form);
      if (res && res.data) {
        localStorage.setItem("token", res.data.token);
        connectSocket();
        setUser(res.data);
        navigate("/dashboard");
      }
    } catch (err) {
      const message =
        err.userMessage ||
        err.response?.data?.message ||
        (err.request
          ? "Cannot reach the server. Check that the backend is running and CORS allows this frontend URL."
          : "Login failed. Try again.");
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="main login-page-shell">
      <div className="login-content is-visible">
        <div className="login-card">
          <aside className="login-brand-panel" aria-label="HireHub overview">
            <div className="login-brand-top">
              <div className="login-brand-badge">
                <span className="login-brand-icon">
                  <Briefcase size={18} />
                </span>
                <span className="login-brand-name">HireHub</span>
              </div>
              <h1 className="login-brand-headline">
                Where talent meets its next chapter.
              </h1>
              <p className="login-brand-subtext">
                Discover curated roles, connect directly with hiring teams, and
                manage your career in one focused workspace.
              </p>
            </div>

            <div className="login-illustration-frame">
              <img src={jobProfile} alt="HireHub recruitment illustration" />
            </div>

            <ul className="login-highlights">
              <li>
                <CheckCircle2 size={16} />
                <span>Verified employers &amp; roles</span>
              </li>
              <li>
                <CheckCircle2 size={16} />
                <span>Real-time candidate messaging</span>
              </li>
            </ul>
          </aside>

          <section className="login-form-panel">
            <div className="login-form-header">
              <span className="login-eyebrow">Welcome back</span>
              <h2>Sign in to HireHub</h2>
              <p>Enter your credentials to access your account.</p>
            </div>

            {error && (
              <div className="login-error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <form className="login-form" onSubmit={handleSubmit}>
              <div className="login-field">
                <label htmlFor="login-email">Email address</label>
                <div className="login-input-wrap">
                  <Mail size={17} className="login-input-icon" />
                  <input
                    id="login-email"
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

              <div className="login-field">
                <div className="login-label-row">
                  <label htmlFor="login-password">Password</label>
                  <Link className="login-forgot-link" to="/forgot-password">
                    Forgot password?
                  </Link>
                </div>
                <div className="login-input-wrap">
                  <Lock size={17} className="login-input-icon" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="login-submit-btn"
                disabled={isSubmitting}
              >
                <span>{isSubmitting ? "Signing in..." : "Sign in"}</span>
                {!isSubmitting && <ArrowRight size={17} />}
              </button>
            </form>

            <div className="login-footer">
              <span>Don&apos;t have an account?</span>
              <Link className="login-register-link" to="/register">
                Create an account
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Login;
