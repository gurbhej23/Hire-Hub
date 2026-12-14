import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import "./passwordReset.css";

const PasswordResetShell = ({
  title,
  description,
  onSubmit,
  submitLabel,
  children,
}) => (
  <div className="password-reset-page">
    <div className="password-reset-shell">
      <div className="password-reset-header">
        <span className="password-reset-badge">
          <ShieldCheck size={15} />
          <span>HireHub Security</span>
        </span>
        <h2 className="password-reset-title">{title}</h2>
        {description ? (
          <p className="password-reset-copy">{description}</p>
        ) : null}
      </div>

      <form onSubmit={onSubmit} className="password-reset-form">
        {children}
        <button type="submit" className="password-reset-button">
          <span>{submitLabel}</span>
          <ArrowRight size={17} />
        </button>
      </form>

      <div className="password-reset-footer">
        <Link to="/login" className="password-reset-back-link">
          <ArrowLeft size={15} />
          <span>Back to Sign in</span>
        </Link>
      </div>
    </div>
  </div>
);

export default PasswordResetShell;
