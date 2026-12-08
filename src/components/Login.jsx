import { useState } from "react";
import AdminLogin from "./AdminLogin";
import CustomerLogin from "./CustomerLogin";

function Login() {
  const [loginType, setLoginType] = useState("customer");

  return (
    <div>
      <h1>Welcome to Ledgr</h1>

      <div>
        <button onClick={() => setLoginType("customer")}>
          Customer Login
        </button>

        <button onClick={() => setLoginType("admin")}>
          Admin Login
        </button>
      </div>

      {loginType === "customer" ? (
        <CustomerLogin />
      ) : (
        <AdminLogin />
      )}
    </div>
  );
}

export default Login;