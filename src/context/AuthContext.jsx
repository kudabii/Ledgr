import {
  createContext,
  useContext,
  useState,
  useRef,
} from "react";

import { useAccounts } from "./AccountsContext";
import { useNotifications } from "./NotificationsContext";
import { delay } from "../utils/delay";

const AuthContext = createContext();

const SESSION_KEY = "ledgr-session";
const CUSTOMER_REMEMBER_KEY = "ledgr-remembered-customer";
const ADMIN_REMEMBER_KEY = "ledgr-remembered-admin";
const ADMIN_ACCOUNT_KEY = "ledgr-admin-account";

const DEFAULT_ADMIN = {
  name: "Administrator",
  username: "admin",
  password: "admin123",
  email: "",
  phone: "",
  role: "admin",
};

// LOAD ADMIN ACCOUNT

function loadAdminAccount() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(ADMIN_ACCOUNT_KEY) || "null",
    );

    return {
      ...DEFAULT_ADMIN,
      ...stored,
    };
  } catch {
    return { ...DEFAULT_ADMIN };
  }
}

// GET CURRENT SESSION

function getSession() {
  try {
    return JSON.parse(
      sessionStorage.getItem(SESSION_KEY) ||
        localStorage.getItem(SESSION_KEY) ||
        "null",
    );
  } catch {
    return null;
  }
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

function saveRememberedIdentifier(
  type,
  identifier,
  rememberMe,
) {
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
  const {
    getAccount,
    updateAccountProfile,
    updateAccountPassword,
  } = useAccounts();

  const { addNotification } = useNotifications();

  const [user, setUser] = useState(getSession);

  const [adminAccount, setAdminAccount] =
    useState(loadAdminAccount);

  const [isAuthenticating, setIsAuthenticating] =
    useState(false);

  const [isLoggingOut, setIsLoggingOut] =
    useState(false);

  const authLock = useRef(false);

  const isAuthenticated = user !== null;

  // SAVE ADMIN ACCOUNT

  function saveAdminAccount(updatedAdmin) {
    localStorage.setItem(
      ADMIN_ACCOUNT_KEY,
      JSON.stringify(updatedAdmin),
    );

    setAdminAccount(updatedAdmin);
  }

  // CREATE SESSION

  function createSession(sessionUser, rememberMe = false) {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);

    const storage = rememberMe
      ? localStorage
      : sessionStorage;

    storage.setItem(
      SESSION_KEY,
      JSON.stringify(sessionUser),
    );

    setUser(sessionUser);
  }

  // UPDATE CURRENT SESSION

  function updateSession(updatedUser) {
    const rememberMe =
      localStorage.getItem(SESSION_KEY) !== null;

    createSession(updatedUser, rememberMe);
  }

  // ADMIN LOGIN

  async function loginAdmin(
    username,
    password,
    rememberMe = false,
  ) {
    if (authLock.current) {
      return {
        success: false,
        message: "Please wait",
      };
    }

    authLock.current = true;
    setIsAuthenticating(true);

    try {
      await delay(800);

      if (
        username !== adminAccount.username ||
        password !== adminAccount.password
      ) {
        return {
          success: false,
          message: "Wrong username or password",
        };
      }

      const admin = {
        name: adminAccount.name,
        username: adminAccount.username,
        email: adminAccount.email,
        phone: adminAccount.phone,
        role: "admin",
      };

      saveRememberedIdentifier(
        "admin",
        username,
        rememberMe,
      );

      createSession(admin, rememberMe);

      return { success: true };
    } catch {
      return {
        success: false,
        message: "Unable to sign in. Please try again.",
      };
    } finally {
      authLock.current = false;
      setIsAuthenticating(false);
    }
  }

  // CUSTOMER LOGIN

  async function loginCustomer(
    accountNumber,
    password,
    rememberMe = false,
  ) {
    if (authLock.current) {
      return {
        success: false,
        message: "Please wait",
      };
    }

    authLock.current = true;
    setIsAuthenticating(true);

    try {
      await delay(800);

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
        email: account.email || "",
        phone: account.phone || "",
        role: account.type,
      };

      saveRememberedIdentifier(
        "customer",
        account.accountNumber,
        rememberMe,
      );

      createSession(customer, rememberMe);

      return { success: true };
    } catch {
      return {
        success: false,
        message: "Unable to sign in. Please try again.",
      };
    } finally {
      authLock.current = false;
      setIsAuthenticating(false);
    }
  }

  // GET CURRENT PROFILE

  function getProfile() {
    if (!user) return null;

    if (user.role === "admin") {
      return {
        name: adminAccount.name,
        username: adminAccount.username,
        email: adminAccount.email,
        phone: adminAccount.phone,
        role: "admin",
      };
    }

    const account = getAccount(user.accountNumber);

    if (!account) return null;

    return {
      name: account.name,
      email: account.email || "",
      phone: account.phone || "",
      accountNumber: account.accountNumber,
      role: account.type,
      status: account.status,
    };
  }

  // UPDATE PROFILE

  function updateProfile(profile) {
    if (!user) {
      return {
        success: false,
        message: "You must be logged in",
      };
    }

    const name = profile.name?.trim() || "";
    const email = profile.email?.trim().toLowerCase() || "";
    const phone = profile.phone?.trim() || "";

    if (name.length < 2) {
      return {
        success: false,
        message: "Enter a valid name",
      };
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return {
        success: false,
        message: "Enter a valid email address",
      };
    }

    if (!/^\+?\d{10,15}$/.test(phone)) {
      return {
        success: false,
        message: "Enter a valid phone number",
      };
    }

    const updatedProfile = {
      name,
      email,
      phone,
    };

    // ADMIN PROFILE

    if (user.role === "admin") {
      const updatedAdmin = {
        ...adminAccount,
        ...updatedProfile,
      };

      saveAdminAccount(updatedAdmin);

      updateSession({
        ...user,
        ...updatedProfile,
      });

      addNotification({
        recipientId: "admin",
        type: "profile-updated",
        title: "Profile updated",
        message:
          "Your administrator profile has been updated successfully.",
      });

      return {
        success: true,
        message: "Profile updated successfully",
        profile: updatedProfile,
      };
    }

    // CUSTOMER PROFILE

    const result = updateAccountProfile(
      user.accountNumber,
      updatedProfile,
    );

    if (!result.success) {
      return result;
    }

    updateSession({
      ...user,
      ...result.profile,
    });

    return result;
  }

  // CHANGE PASSWORD

  function changePassword(currentPassword, newPassword) {
    if (!user) {
      return {
        success: false,
        message: "You must be logged in",
      };
    }

    if (!currentPassword) {
      return {
        success: false,
        message: "Enter your current password",
      };
    }

    if (
      typeof newPassword !== "string" ||
      newPassword.length < 8 ||
      !newPassword.trim()
    ) {
      return {
        success: false,
        message: "Password must contain at least 8 characters",
      };
    }

    if (currentPassword === newPassword) {
      return {
        success: false,
        message:
          "New password must differ from your current password",
      };
    }

    // ADMIN PASSWORD

    if (user.role === "admin") {
      if (adminAccount.password !== currentPassword) {
        return {
          success: false,
          message: "Current password is incorrect",
        };
      }

      saveAdminAccount({
        ...adminAccount,
        password: newPassword,
      });

      addNotification({
        recipientId: "admin",
        type: "password-changed",
        title: "Password changed",
        message:
          "Your administrator password has been changed successfully.",
      });

      return {
        success: true,
        message: "Password changed successfully",
      };
    }

    // CUSTOMER PASSWORD

    return updateAccountPassword(
      user.accountNumber,
      currentPassword,
      newPassword,
    );
  }

  // LOGOUT

  async function logout() {
    if (authLock.current) return;

    authLock.current = true;
    setIsLoggingOut(true);

    try {
      await delay(500);

      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);

      setUser(null);
    } finally {
      authLock.current = false;
      setIsLoggingOut(false);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isAuthenticating,
        isLoggingOut,
        loginAdmin,
        loginCustomer,
        getRememberedIdentifier,
        getProfile,
        updateProfile,
        changePassword,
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