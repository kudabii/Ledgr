import { useState } from "react";
import AdminLogin from "./AdminLogin";
import CustomerLogin from "./CustomerLogin";

function Login() {
  const [loginType, setLoginType] = useState("customer");

  return (
    <main className="login-page">
      <div className="login-container">
        <h1 className="login-title">Welcome to Ledgr</h1>

        <div className="login-tabs">
          <button
            className={`btn login-tab ${
              loginType === "customer" ? "active" : ""
            }`}
            onClick={() => setLoginType("customer")}
          >
            Customer Login
          </button>

          <button
            className={`btn login-tab ${
              loginType === "admin" ? "active" : ""
            }`}
            onClick={() => setLoginType("admin")}
          >
            Admin Login
          </button>
        </div>

        <div className="login-content">
          {loginType === "customer" ? (
            <CustomerLogin />
          ) : (
            <AdminLogin />
          )}
        </div>
      </div>
    </main>
  );
}

export default Login;