import { createContext, useContext, useState } from "react";
import { useAccounts } from "./AccountsContext";

const AuthContext = createContext();

const SESSION_KEY = "ledgr-session";

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";

// GET CURRENT SESSION

function getSession() {
  return JSON.parse(
    sessionStorage.getItem(SESSION_KEY) || "null"
  );
}

// AUTH PROVIDER

export function AuthProvider({ children }) {
  const { getAccount } = useAccounts();

  const [user, setUser] = useState(getSession);

  const isAuthenticated = user !== null;

  // CREATE SESSION

  function createSession(sessionUser) {
    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify(sessionUser)
    );

    setUser(sessionUser);
  }

  // ADMIN LOGIN

  function loginAdmin(username, password) {
    if (
      username !== ADMIN_USERNAME ||
      password !== ADMIN_PASSWORD
    ) {
      return {
        success: false,
        message: "Wrong username or password",
      };
    }

    const admin = {
      name: "Administrator",
      username: ADMIN_USERNAME,
      role: "admin",
    };

    createSession(admin);

    return { success: true };
  }

  // CUSTOMER LOGIN

  function loginCustomer(accountNumber, password, accountType) {
    const account = getAccount(accountNumber.trim());

    if (!account || account.password !== password) {
      return {
        success: false,
        message: "Invalid account number or password",
      };
    }

    if (account.type !== accountType) {
      return {
        success: false,
        message: "Incorrect account type selected",
      };
    }

    if (account.status === "suspended") {
      return {
        success: false,
        message: "Account suspended",
        code: "ACCOUNT_SUSPENDED",
      };
    }

    const customer = {
      name: account.name,
      accountNumber: account.accountNumber,
      role: account.type,
    };

    createSession(customer);

    return { success: true };
  }

  // LOGOUT

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        loginAdmin,
        loginCustomer,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}