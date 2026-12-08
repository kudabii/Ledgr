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

    const result = loginCustomer(accountNumber, password, accountType);

    if (!result.success) {
      if (result.code === "ACCOUNT_SUSPENDED") {
        setIsSuspended(true);
      } else {
        setError(result.message);
      }
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <h1>Customer Login</h1>

        <select
          value={accountType}
          onChange={(event) => setAccountType(event.target.value)}
          required
        >
          <option value="" disabled>
            Select account type
          </option>
          <option value="individual">Individual Account</option>
          <option value="business">Business Account</option>
        </select>

        <input
          type="text"
          placeholder="Account number"
          value={accountNumber}
          onChange={(event) => setAccountNumber(event.target.value)}
          inputMode="numeric"
          required
        />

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
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            <button
              className="password-toggle"
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="password-toggle-icon" size={20} />
              ) : (
                <Eye className="password-toggle-icon" size={20} />
              )}
            </button>
          </div>
        </div>

        <button type="submit">Log in</button>

        {error && <p>{error}</p>}
      </form>

      {isSuspended && (
        <dialog open>
          <h2>Account suspended</h2>

          <p>
            Your account has been suspended. Please contact support for
            assistance.
          </p>

          <button onClick={() => setIsSuspended(false)}>Close</button>
        </dialog>
      )}
    </div>
  );
}

export default CustomerLogin;
