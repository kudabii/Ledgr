import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Eye, EyeOff } from "lucide-react";

function AdminLogin() {
  const { loginAdmin } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();

    const result = loginAdmin(username, password);

    if (!result.success) {
      setError(result.message);
      return;
    }

    setError("");
  }

  return (
    <form
      className="login-form admin-login-form"
      onSubmit={handleSubmit}
    >
      <h2 className="login-form-title">Ledgr Admin</h2>

      <div className="form-group">
        <label className="form-label" htmlFor="username">
          Username
        </label>

        <input
          className="form-input"
          id="username"
          type="text"
          placeholder="Enter username"
          value={username}
          onChange={(event) =>
            setUsername(event.target.value)
          }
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
  );
}

export default AdminLogin;