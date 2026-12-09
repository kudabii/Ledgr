import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Eye, EyeOff, UserRound, LockKeyhole, ArrowRight } from "lucide-react";

function AdminLogin() {
  const { loginAdmin, getRememberedIdentifier } = useAuth();

  const [username, setUsername] = useState(() =>
    getRememberedIdentifier("admin"),
  );

  const [rememberMe, setRememberMe] = useState(() =>
    Boolean(getRememberedIdentifier("admin")),
  );

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [usernameReadOnly, setUsernameReadOnly] = useState(true);
  const [passwordReadOnly, setPasswordReadOnly] = useState(true);

  // HANDLE ADMIN LOGIN

  function handleSubmit(event) {
    event.preventDefault();

    setError("");

    const result = loginAdmin(username.trim(), password, rememberMe);

    if (!result.success) {
      setError(result.message);
    }
  }

  return (
    <form
      className="login-form admin-login-form"
      id="admin-login-form"
      autoComplete="off"
      onSubmit={handleSubmit}
    >
      {/* FORM HEADER */}

      <div className="login-form-header">
        <h2 className="login-form-title">Admin Login</h2>

        <p className="login-form-description">
          Enter your credentials to manage Ledgr.
        </p>
      </div>

      {/* USERNAME */}

      <div className="form-group">
        <label className="form-label" htmlFor="admin-username">
          Username
        </label>

        <div className="login-input-wrapper">
          <UserRound
            className="login-input-icon"
            size={18}
            aria-hidden="true"
          />

          <input
            className="form-input login-input"
            id="admin-username"
            name="ledgr-admin-username"
            type="text"
            placeholder="Enter username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            readOnly={usernameReadOnly}
            onFocus={() => setUsernameReadOnly(false)}
            autoComplete="off"
            required
          />
        </div>
      </div>

      {/* PASSWORD */}

      <div className="form-group">
        <label className="form-label" htmlFor="admin-password">
          Password
        </label>

        <div className="login-input-wrapper password-input-wrapper">
          <LockKeyhole
            className="login-input-icon"
            size={18}
            aria-hidden="true"
          />

          <input
            className="form-input login-input password-input"
            id="admin-password"
            name="ledgr-admin-password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            readOnly={passwordReadOnly}
            onFocus={() => setPasswordReadOnly(false)}
            autoComplete="off"
            required
          />

          <button
            className="password-toggle"
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff className="password-toggle-icon" size={18} />
            ) : (
              <Eye className="password-toggle-icon" size={18} />
            )}
          </button>
        </div>
      </div>

      {/* REMEMBER ME */}

      <div className="login-options">
        <label className="remember-me-label" htmlFor="admin-remember-me">
          <input
            className="remember-me-checkbox"
            id="admin-remember-me"
            name="admin-remember-me"
            type="checkbox"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
          />

          <span className="remember-me-text">Remember me</span>
        </label>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <p className="feedback-message feedback-error login-error" role="alert">
          {error}
        </p>
      )}

      {/* LOGIN BUTTON */}

      <button className="btn btn-primary login-submit" type="submit">
        <span className="login-submit-label">Log in</span>

        <ArrowRight
          className="login-submit-icon"
          size={18}
          aria-hidden="true"
        />
      </button>
    </form>
  );
}

export default AdminLogin;
