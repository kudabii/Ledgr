import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import AdminLogin from "./AdminLogin";
import CustomerLogin from "./CustomerLogin";
import Logo from "./Logo";

function Login() {
  const [loginType, setLoginType] = useState("customer");

  return (
    <main className="login-page">
      <div className="login-container">

        {/* LEDGR BRANDING */}

        <header className="login-brand">
          <h1 className="login-title">
            <Logo size={36} />
          </h1>

          <p className="login-tagline">
            Banking made simple.
          </p>
        </header>

        {/* LOGIN TYPE SWITCHER */}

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
            onClick={() => setLoginType("admin")}
          >
            Admin
          </button>
        </div>

        {/* LOGIN FORM */}

        <div className="login-content">
          {loginType === "customer" ? (
            <CustomerLogin />
          ) : (
            <AdminLogin />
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