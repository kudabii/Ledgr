import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Eye, EyeOff, ShieldAlert } from "lucide-react";

function CustomerLogin() {
  const { loginCustomer } = useAuth();

  const [accountNumber, setAccountNumber] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSuspended, setIsSuspended] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // HANDLE CUSTOMER LOGIN

  function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setIsSuspended(false);

    const result = loginCustomer(
      accountNumber.trim(),
      password
    );

    if (!result.success) {
      if (result.code === "ACCOUNT_SUSPENDED") {
        setIsSuspended(true);
      } else {
        setError(result.message);
      }
    }
  }

  return (
    <div className="customer-login">
      <form
        className="login-form customer-login-form"
        onSubmit={handleSubmit}
      >
        <h2 className="login-form-title">Customer Login</h2>

        {/* ACCOUNT NUMBER */}

        <div className="form-group">
          <label className="form-label" htmlFor="accountNumber">
            Account Number
          </label>

          <input
            className="form-input"
            id="accountNumber"
            type="text"
            placeholder="Enter account number"
            value={accountNumber}
            onChange={(event) =>
              setAccountNumber(event.target.value)
            }
            inputMode="numeric"
            autoComplete="username"
            required
          />
        </div>

        {/* PASSWORD */}

        <div className="form-group">
          <label className="form-label" htmlFor="password">
            Password
          </label>

          <div className="password-input-wrapper">
            <input
              className="form-input password-input"
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              autoComplete="current-password"
              required
            />

            <button
              className="password-toggle"
              type="button"
              onClick={() =>
                setShowPassword((prev) => !prev)
              }
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
            >
              {showPassword ? (
                <EyeOff
                  className="password-toggle-icon"
                  size={20}
                />
              ) : (
                <Eye
                  className="password-toggle-icon"
                  size={20}
                />
              )}
            </button>
          </div>
        </div>

        {/* LOGIN BUTTON */}

        <button
          className="btn btn-primary login-submit"
          type="submit"
        >
          Log in
        </button>

        {/* ERROR MESSAGE */}

        {error && (
          <p
            className="feedback-message feedback-error"
            role="alert"
          >
            {error}
          </p>
        )}
      </form>

      {/* ACCOUNT SUSPENSION DIALOG */}

      {isSuspended && (
        <div className="suspension-overlay">
          <dialog
            className="suspension-dialog"
            aria-labelledby="suspension-title"
            aria-describedby="suspension-description"
            open
          >
            <div className="suspension-icon-wrapper">
              <ShieldAlert
                className="suspension-icon"
                size={32}
              />
            </div>

            <h2
              className="dialog-title"
              id="suspension-title"
            >
              Account suspended
            </h2>

            <p
              className="dialog-description"
              id="suspension-description"
            >
              Your account has been suspended. You are currently
              unable to access your Ledgr account.
            </p>

            <div className="suspension-support">
              <p className="suspension-support-text">
                Please contact customer support for assistance.
              </p>
            </div>

            <div className="dialog-actions">
              <button
                className="btn suspension-close-button"
                type="button"
                onClick={() => setIsSuspended(false)}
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