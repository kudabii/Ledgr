import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";

import Loader from "./Loader";

function CustomerLogin({ onForgotPassword }) {
  const {
    loginCustomer,
    getRememberedIdentifier,
    isAuthenticating,
  } = useAuth();

  const [email, setEmail] = useState(() =>
    getRememberedIdentifier("customer"),
  );

  const [rememberMe, setRememberMe] = useState(() =>
    Boolean(getRememberedIdentifier("customer")),
  );

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [suspensionDetails, setSuspensionDetails] =
    useState(null);

  const [showPassword, setShowPassword] = useState(false);

  // HANDLE CUSTOMER LOGIN

  async function handleSubmit(event) {
    event.preventDefault();

    if (isAuthenticating) return;

    setError("");
    setSuspensionDetails(null);

    const result = await loginCustomer(
      email.trim().toLowerCase(),
      password,
      rememberMe,
    );

    if (!result.success) {
      if (result.code === "ACCOUNT_SUSPENDED") {
        setSuspensionDetails({
          reason:
            result.restriction?.reason ||
            "Your account has been suspended by an administrator.",

          resolution:
            result.restriction?.resolution ||
            "Please contact customer support or visit your nearest branch.",
        });
      } else {
        setError(result.message);
      }
    }
  }

  // CLOSE SUSPENSION DIALOG

  function closeSuspensionDialog() {
    setSuspensionDetails(null);
  }

  return (
    <div className="customer-login">
      <form
        className="login-form customer-login-form"
        id="customer-login-form"
        autoComplete="off"
        onSubmit={handleSubmit}
        aria-busy={isAuthenticating}
      >
        {/* FORM HEADER */}

        <div className="login-form-header">
          <h2 className="login-form-title">
            Customer Login
          </h2>

          <p className="login-form-description">
            Enter your credentials to access your account.
          </p>
        </div>

        {/* EMAIL ADDRESS */}

        <div className="form-group">
          <label
            className="form-label"
            htmlFor="customer-email"
          >
            Email Address
          </label>

          <div className="login-input-wrapper">
            <Mail
              className="login-input-icon"
              size={18}
              aria-hidden="true"
            />

            <input
              className="form-input login-input"
              id="customer-email"
              name="ledgr-customer-email"
              type="email"
              placeholder="Enter email address"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              inputMode="email"
              autoComplete="section-customer username"
              autoCapitalize="none"
              spellCheck={false}
              disabled={isAuthenticating}
              required
            />
          </div>
        </div>

        {/* PASSWORD */}

        <div className="form-group">
          <label
            className="form-label"
            htmlFor="customer-password"
          >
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
              id="customer-password"
              name="customer-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              autoComplete="section-customer current-password"
              disabled={isAuthenticating}
              required
            />

            <button
              className="password-toggle"
              type="button"
              disabled={isAuthenticating}
              onClick={() =>
                setShowPassword((prev) => !prev)
              }
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
              }
            >
              {showPassword ? (
                <EyeOff
                  className="password-toggle-icon"
                  size={18}
                />
              ) : (
                <Eye
                  className="password-toggle-icon"
                  size={18}
                />
              )}
            </button>
          </div>
        </div>

        {/* REMEMBER ME AND PASSWORD RECOVERY */}

        <div className="login-options">
          <label
            className="remember-me-label"
            htmlFor="customer-remember-me"
          >
            <input
              className="remember-me-checkbox"
              id="customer-remember-me"
              name="customer-remember-me"
              type="checkbox"
              checked={rememberMe}
              disabled={isAuthenticating}
              onChange={(event) =>
                setRememberMe(event.target.checked)
              }
            />

            <span className="remember-me-text">
              Remember me
            </span>
          </label>

          <button
            className="forgot-password-button"
            type="button"
            onClick={onForgotPassword}
            disabled={isAuthenticating}
          >
            Forgot password?
          </button>
        </div>

        {/* ERROR MESSAGE */}

        {error && (
          <p
            className="feedback-message feedback-error login-error"
            role="alert"
          >
            {error}
          </p>
        )}

        {/* LOGIN BUTTON */}

        <button
          className={`btn btn-primary login-submit ${
            isAuthenticating ? "btn-loading" : ""
          }`}
          type="submit"
          disabled={isAuthenticating}
        >
          {isAuthenticating ? (
            <Loader
              size={18}
              text="Logging in..."
              className="login-button-loader"
            />
          ) : (
            <>
              <span className="login-submit-label">
                Log in
              </span>

              <ArrowRight
                className="login-submit-icon"
                size={18}
                aria-hidden="true"
              />
            </>
          )}
        </button>
      </form>

      {/* ACCOUNT SUSPENSION DIALOG */}

      {suspensionDetails && (
        <div className="suspension-overlay">
          <dialog
            className="suspension-dialog"
            aria-labelledby="suspension-title"
            aria-describedby="suspension-description"
            aria-modal="true"
            open
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                closeSuspensionDialog();
              }
            }}
          >
            <div className="suspension-icon-wrapper">
              <ShieldAlert
                className="suspension-icon"
                size={32}
                aria-hidden="true"
              />
            </div>

            <h2
              className="dialog-title"
              id="suspension-title"
            >
              Account suspended
            </h2>

            <p
              className="suspension-description"
              id="suspension-description"
            >
              You cannot access your account until the
              suspension has been resolved.
            </p>

            {/* SUSPENSION REASON */}

            <div className="suspension-support suspension-reason">
              <h3 className="suspension-detail-label">
                Reason for suspension
              </h3>

              <p className="suspension-support-text">
                {suspensionDetails.reason}
              </p>
            </div>

            {/* RESOLUTION INSTRUCTIONS */}

            <div className="suspension-support suspension-resolution">
              <h3 className="suspension-detail-label">
                How to resolve this
              </h3>

              <p className="suspension-support-text">
                {suspensionDetails.resolution}
              </p>
            </div>

            <div className="dialog-actions">
              <button
                className="btn suspension-close-button"
                type="button"
                onClick={closeSuspensionDialog}
                autoFocus
              >
                Close
              </button>
            </div>
          </dialog>
        </div>
      )}
    </div>
  );
}

export default CustomerLogin;