import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Eye, EyeOff } from "lucide-react";

function CustomerLogin() {
  const { loginCustomer } = useAuth();

  const [accountType, setAccountType] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSuspended, setIsSuspended] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setIsSuspended(false);

    const result = loginCustomer(
      accountNumber,
      password,
      accountType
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

        <div className="form-group">
          <label className="form-label" htmlFor="accountType">
            Account Type
          </label>

          <select
            className="form-select"
            id="accountType"
            value={accountType}
            onChange={(event) =>
              setAccountType(event.target.value)
            }
            required
          >
            <option value="" disabled>
              Select account type
            </option>

            <option value="individual">
              Individual Account
            </option>

            <option value="business">
              Business Account
            </option>
          </select>
        </div>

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

        <button
          className="btn btn-primary login-submit"
          type="submit"
        >
          Log in
        </button>

        {error && (
          <p
            className="feedback-message feedback-error"
            role="alert"
          >
            {error}
          </p>
        )}
      </form>

      {isSuspended && (
        <dialog className="suspension-dialog" open>
          <h2 className="dialog-title">
            Account suspended
          </h2>

          <p className="dialog-description">
            Your account has been suspended. Please contact
            support for assistance.
          </p>

          <div className="dialog-actions">
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => setIsSuspended(false)}
            >
              Close
            </button>
          </div>
        </dialog>
      )}
    </div>
  );
}

export default CustomerLogin;