import { createContext, useContext, useState } from "react";
import { useAccounts } from "./AccountsContext";

const AuthContext = createContext();

const SESSION_KEY = "ledgr-session";
const CUSTOMER_REMEMBER_KEY = "ledgr-remembered-customer";
const ADMIN_REMEMBER_KEY = "ledgr-remembered-admin";

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";

// GET CURRENT SESSION

function getSession() {
  return JSON.parse(
    sessionStorage.getItem(SESSION_KEY) ||
      localStorage.getItem(SESSION_KEY) ||
      "null"
  );
}

// GET REMEMBERED IDENTIFIER

function getRememberedIdentifier(type) {
  const key =
    type === "admin"
      ? ADMIN_REMEMBER_KEY
      : CUSTOMER_REMEMBER_KEY;

  return localStorage.getItem(key) || "";
}

// SAVE REMEMBERED IDENTIFIER

function saveRememberedIdentifier(type, identifier, rememberMe) {
  const key =
    type === "admin"
      ? ADMIN_REMEMBER_KEY
      : CUSTOMER_REMEMBER_KEY;

  if (rememberMe) {
    localStorage.setItem(key, identifier);
  } else {
    localStorage.removeItem(key);
  }
}

// AUTH PROVIDER

export function AuthProvider({ children }) {
  const { getAccount } = useAccounts();

  const [user, setUser] = useState(getSession);

  const isAuthenticated = user !== null;

  // CREATE SESSION

  function createSession(sessionUser, rememberMe = false) {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);

    const storage = rememberMe
      ? localStorage
      : sessionStorage;

    storage.setItem(
      SESSION_KEY,
      JSON.stringify(sessionUser)
    );

    setUser(sessionUser);
  }

  // ADMIN LOGIN

  function loginAdmin(username, password, rememberMe = false) {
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

    saveRememberedIdentifier(
      "admin",
      username,
      rememberMe
    );

    createSession(admin, rememberMe);

    return { success: true };
  }

  // CUSTOMER LOGIN

  function loginCustomer(
    accountNumber,
    password,
    rememberMe = false
  ) {
    const account = getAccount(accountNumber.trim());

    if (!account || account.password !== password) {
      return {
        success: false,
        message: "Invalid account number or password",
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

    saveRememberedIdentifier(
      "customer",
      account.accountNumber,
      rememberMe
    );

    createSession(customer, rememberMe);

    return { success: true };
  }

  // LOGOUT

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);

    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        loginAdmin,
        loginCustomer,
        getRememberedIdentifier,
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