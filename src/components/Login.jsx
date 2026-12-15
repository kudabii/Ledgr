import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

import AdminLogin from "./AdminLogin";
import CustomerLogin from "./CustomerLogin";
import ForgotPassword from "./ForgotPassword";
import Logo from "./Logo";
import "./Login.css";

function Login() {
  const [loginType, setLoginType] = useState("customer");
  const [showForgotPassword, setShowForgotPassword] =
    useState(false);

  const { isAuthenticating } = useAuth();

  return (
    <main
      className={`login-page ${
        isAuthenticating ? "login-processing" : ""
      }`}
      aria-busy={isAuthenticating}
    >
      <div className="login-container">
        <header className="login-brand">
          <h1 className="login-title">
            <Logo size={36} />
          </h1>

          <p className="login-tagline">
            Banking made simple.
          </p>
        </header>

        {/* LOGIN TYPE SWITCHER */}

        {!showForgotPassword && (
          <div
            className={`login-tabs login-tabs-${loginType}`}
            role="group"
            aria-label="Login type"
          >
            <button
              className={`btn login-tab ${
                loginType === "customer" ? "active" : ""
              }`}
              type="button"
              aria-pressed={loginType === "customer"}
              disabled={isAuthenticating}
              onClick={() => setLoginType("customer")}
            >
              Customer
            </button>

            <button
              className={`btn login-tab ${
                loginType === "admin" ? "active" : ""
              }`}
              type="button"
              aria-pressed={loginType === "admin"}
              disabled={isAuthenticating}
              onClick={() => setLoginType("admin")}
            >
              Admin
            </button>
          </div>
        )}

        {/* LOGIN AND PASSWORD RECOVERY */}

        <div className="login-content">
          {showForgotPassword ? (
            <ForgotPassword
              loginType={loginType}
              onBack={() => setShowForgotPassword(false)}
            />
          ) : loginType === "customer" ? (
            <CustomerLogin
              onForgotPassword={() =>
                setShowForgotPassword(true)
              }
            />
          ) : (
            <AdminLogin
              onForgotPassword={() =>
                setShowForgotPassword(true)
              }
            />
          )}
        </div>

        {/* LOGIN CARD FOOTER */}

        <footer className="login-card-footer">
          <ShieldCheck
            className="login-security-icon"
            size={16}
            aria-hidden="true"
          />

          <span className="login-security-text">
            Ledgr Banking is secure and protected.
          </span>
        </footer>
      </div>

      {/* PAGE FOOTER */}

      <footer className="login-page-footer">
        <p className="login-copyright">
          © {new Date().getFullYear()} Ledgr. All rights reserved.
        </p>
      </footer>
    </main>
  );
}

export default Login;