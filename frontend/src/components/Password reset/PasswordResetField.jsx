import { useState } from "react";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";

const PasswordResetField = ({
  type,
  placeholder,
  value,
  onChange,
  required = true,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const isEmail = type === "email";
  const resolvedType = isPassword && showPassword ? "text" : type;

  return (
    <div className="password-reset-field">
      <label className="password-reset-label">
        {isEmail ? "Email address" : isPassword ? "New password" : placeholder}
      </label>
      <div className="password-reset-input-wrap">
        <span className="password-reset-input-icon">
          {isEmail ? <Mail size={17} /> : <Lock size={17} />}
        </span>
        <input
          className="password-reset-input"
          type={resolvedType}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required={required}
        />
        {isPassword ? (
          <button
            type="button"
            className="password-reset-toggle"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        ) : null}
      </div>
    </div>
  );
};

export default PasswordResetField;
