import { createContext, useContext, useState, useRef } from "react";

import { useAccounts } from "./AccountsContext";
import { useNotifications } from "./NotificationsContext";
import { useAudit } from "./AuditContext";
import { delay } from "../utils/delay";

import {
  loadAdminAccounts,
  saveAdminAccounts,
  getAdminById,
  getAdminByUsername,
  createAdminSession,
} from "../utils/adminAccounts";

const AuthContext = createContext();

const SESSION_KEY = "ledgr-session";
const CUSTOMER_REMEMBER_KEY = "ledgr-remembered-customer";
const ADMIN_REMEMBER_KEY = "ledgr-remembered-admin";

const RESET_CODE_EXPIRY = 5 * 60 * 1000;
const MAX_RESET_ATTEMPTS = 5;

// GET CURRENT SESSION

function getSession() {
  try {
    const session = JSON.parse(
      sessionStorage.getItem(SESSION_KEY) ||
        localStorage.getItem(SESSION_KEY) ||
        "null",
    );

    if (!session) return null;

    // MIGRATE AND VALIDATE ADMINISTRATOR SESSIONS

    if (session.role === "admin") {
      const admins = loadAdminAccounts();

      const admin = session.id
        ? getAdminById(admins, session.id)
        : getAdminByUsername(admins, session.username);

      return admin ? createAdminSession(admin) : null;
    }

    return session;
  } catch {
    return null;
  }
}

// GET REMEMBERED IDENTIFIER

function getRememberedIdentifier(type) {
  const key = type === "admin" ? ADMIN_REMEMBER_KEY : CUSTOMER_REMEMBER_KEY;

  const identifier = localStorage.getItem(key) || "";

  if (type === "customer" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
    return "";
  }

  return identifier;
}

// SAVE REMEMBERED IDENTIFIER

function saveRememberedIdentifier(type, identifier, rememberMe) {
  const key = type === "admin" ? ADMIN_REMEMBER_KEY : CUSTOMER_REMEMBER_KEY;

  if (rememberMe) {
    localStorage.setItem(key, identifier);
  } else {
    localStorage.removeItem(key);
  }
}

// GENERATE DEMO RESET CODE

function generateResetCode() {
  const randomValue = new Uint32Array(1);

  crypto.getRandomValues(randomValue);

  return String(100000 + (randomValue[0] % 900000));
}

// AUTH PROVIDER

export function AuthProvider({ children }) {
  const { accounts, getAccount, updateAccountProfile, updateAccountPassword } =
    useAccounts();

  const { addNotification } = useNotifications();
  const { logActivity } = useAudit();

  const [user, setUser] = useState(getSession);

  const [adminAccounts, setAdminAccounts] = useState(loadAdminAccounts);

  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const authLock = useRef(false);

  const passwordResetRef = useRef(null);

  const isAuthenticated = user !== null;

  const isChecker = user?.role === "admin" && user?.adminRole === "checker";

  // GET CURRENT ADMINISTRATOR

  const adminAccount =
    user?.role === "admin" ? getAdminById(adminAccounts, user.id) : null;

  // RECORD ADMIN AUTHENTICATION ACTIVITY

  function logAdminAuth({
    admin = null,
    action,
    outcome = "success",
    description,
    target = null,
    details = {},
  }) {
    return logActivity({
      admin,
      action,
      category: "authentication",
      target,
      outcome,
      description,
      details,
    });
  }

  // RECORD FAILED AUTHENTICATED ADMIN ACTION

  function adminActionFailure(action, message) {
    if (user?.role === "admin") {
      logAdminAuth({
        admin: user,
        action,
        outcome: "failed",
        description: message,
        target: {
          type: "admin",
          id: user.id,
          name: user.name,
        },
      });
    }

    return {
      success: false,
      message,
    };
  }

  // RECORD ADMIN PASSWORD RECOVERY ACTIVITY

  function logAdminRecovery(request, action, outcome, description) {
    if (request?.loginType === "customer") {
      const account = getAccount(request.accountNumber);
      logActivity({
        actor: {
          name: account?.name,
          accountNumber: request.accountNumber,
          role: account?.type,
        },
        action: action.replace(/^admin-/, "customer-"),
        category: "security",
        outcome,
        description: "Customer password recovery: " + outcome,
      });
      return;
    }
    if (request?.loginType !== "admin") return;

    const account = getAdminById(adminAccounts, request.adminId);

    logAdminAuth({
      admin: null,
      action,
      outcome,
      description,
      target: {
        type: "admin",
        id: request.adminId,
        name: account?.name || "Administrator",
      },
      details: {
        source: "password-recovery",
      },
    });
  }

  // SAVE INDIVIDUAL ADMINISTRATOR ACCOUNT

  function saveAdminAccount(updatedAdmin) {
    const updatedAccounts = adminAccounts.map((admin) =>
      admin.id === updatedAdmin.id ? updatedAdmin : admin,
    );

    saveAdminAccounts(updatedAccounts);

    setAdminAccounts(updatedAccounts);
  }

  // CREATE SESSION

  function createSession(sessionUser, rememberMe = false) {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);

    const storage = rememberMe ? localStorage : sessionStorage;

    storage.setItem(SESSION_KEY, JSON.stringify(sessionUser));

    passwordResetRef.current = null;

    setUser(sessionUser);
  }

  // UPDATE CURRENT SESSION

  function updateSession(updatedUser) {
    const rememberMe = localStorage.getItem(SESSION_KEY) !== null;

    createSession(updatedUser, rememberMe);
  }

  // ADMIN LOGIN

  async function loginAdmin(username, password, rememberMe = false) {
    if (authLock.current) {
      return {
        success: false,
        message: "Please wait",
      };
    }

    authLock.current = true;
    setIsAuthenticating(true);

    let account = null;

    try {
      await delay(800);

      account = getAdminByUsername(adminAccounts, username);

      if (!account || account.password !== password) {
        logAdminAuth({
          admin: null,
          action: "admin-login",
          outcome: "failed",
          description: "Invalid administrator credentials",
          target: account
            ? {
                type: "admin",
                id: account.id,
                name: account.name,
              }
            : null,
          details: {
            attemptedUsername:
              typeof username === "string" ? username.trim().slice(0, 100) : "",
          },
        });

        return {
          success: false,
          message: "Wrong username or password",
        };
      }

      const admin = createAdminSession(account);

      saveRememberedIdentifier("admin", account.username, rememberMe);

      createSession(admin, rememberMe);

      logAdminAuth({
        admin,
        action: "admin-login",
        description: "Administrator signed in successfully",
        target: {
          type: "admin",
          id: admin.id,
          name: admin.name,
        },
        details: {
          rememberMe,
        },
      });

      return { success: true };
    } catch {
      logAdminAuth({
        admin: null,
        action: "admin-login",
        outcome: "failed",
        description: "Administrator sign-in could not be completed",
        target: account
          ? {
              type: "admin",
              id: account.id,
              name: account.name,
            }
          : null,
      });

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

  async function loginCustomer(email, password, rememberMe = false) {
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

      const cleanEmail =
        typeof email === "string" ? email.trim().toLowerCase() : "";

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return {
          success: false,
          message: "Enter a valid email address",
        };
      }

      const matchingAccounts = accounts.filter(
        (account) => account.email?.trim().toLowerCase() === cleanEmail,
      );

      const account =
        matchingAccounts.length === 1 ? matchingAccounts[0] : null;

      if (!account || account.password !== password) {
        return {
          success: false,
          message: "Invalid email address or password",
        };
      }

      if (account.status === "suspended") {
        return {
          success: false,
          message: "Account suspended",
          code: "ACCOUNT_SUSPENDED",

          restriction: {
            reason:
              account.restriction?.reason ||
              "Your account has been suspended by an administrator.",

            resolution:
              account.restriction?.resolution ||
              "Please contact customer support or visit your nearest branch.",
          },
        };
      }

      const customer = {
        name: account.name,
        accountNumber: account.accountNumber,
        email: account.email || "",
        phone: account.phone || "",
        role: account.type,
      };

      saveRememberedIdentifier("customer", cleanEmail, rememberMe);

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
      return adminAccount ? createAdminSession(adminAccount) : null;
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
      return adminActionFailure("admin-profile-update", "Enter a valid name");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return adminActionFailure(
        "admin-profile-update",
        "Enter a valid email address",
      );
    }

    if (!/^\+?\d{10,15}$/.test(phone)) {
      return adminActionFailure(
        "admin-profile-update",
        "Enter a valid phone number",
      );
    }

    const updatedProfile = {
      name,
      email,
      phone,
    };

    // ADMIN PROFILE

    if (user.role === "admin") {
      if (!adminAccount) {
        return adminActionFailure(
          "admin-profile-update",
          "Administrator account not found",
        );
      }

      const emailExists = adminAccounts.some(
        (admin) =>
          admin.id !== user.id && admin.email?.trim().toLowerCase() === email,
      );

      if (emailExists) {
        return adminActionFailure(
          "admin-profile-update",
          "This email address is already in use",
        );
      }

      const changedFields = Object.keys(updatedProfile).filter(
        (field) => (adminAccount[field] || "") !== updatedProfile[field],
      );

      const updatedAdmin = {
        ...adminAccount,
        ...updatedProfile,
      };

      saveAdminAccount(updatedAdmin);

      updateSession(createAdminSession(updatedAdmin));

      logAdminAuth({
        admin: user,
        action: "admin-profile-update",
        description: "Administrator profile updated",
        target: {
          type: "admin",
          id: user.id,
          name: user.name,
        },
        details: {
          changedFields,
        },
      });

      addNotification({
        recipientId: "admin",
        type: "profile-updated",
        title: "Profile updated",
        message: "Your administrator profile has been updated successfully.",
      });

      return {
        success: true,
        message: "Profile updated successfully",
        profile: updatedProfile,
      };
    }

    // PREVENT DUPLICATE CUSTOMER EMAIL ADDRESSES

    const emailExists = accounts.some(
      (account) =>
        account.accountNumber !== user.accountNumber &&
        account.email?.trim().toLowerCase() === email,
    );

    if (emailExists) {
      return {
        success: false,
        message: "This email address is already in use",
      };
    }

    // CUSTOMER PROFILE

    const result = updateAccountProfile(user.accountNumber, updatedProfile);

    if (!result.success) {
      return result;
    }

    // UPDATE REMEMBERED CUSTOMER EMAIL

    if (localStorage.getItem(CUSTOMER_REMEMBER_KEY)) {
      saveRememberedIdentifier("customer", email, true);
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
      return adminActionFailure(
        "admin-password-change",
        "Enter your current password",
      );
    }

    if (
      typeof newPassword !== "string" ||
      newPassword.length < 8 ||
      !newPassword.trim()
    ) {
      return adminActionFailure(
        "admin-password-change",
        "Password must contain at least 8 characters",
      );
    }

    if (currentPassword === newPassword) {
      return adminActionFailure(
        "admin-password-change",
        "New password must differ from your current password",
      );
    }

    // ADMIN PASSWORD

    if (user.role === "admin") {
      if (!adminAccount) {
        return adminActionFailure(
          "admin-password-change",
          "Administrator account not found",
        );
      }

      if (adminAccount.password !== currentPassword) {
        return adminActionFailure(
          "admin-password-change",
          "Current password is incorrect",
        );
      }

      saveAdminAccount({
        ...adminAccount,
        password: newPassword,
      });

      logAdminAuth({
        admin: user,
        action: "admin-password-change",
        description: "Administrator password changed successfully",
        target: {
          type: "admin",
          id: user.id,
          name: user.name,
        },
      });

      addNotification({
        recipientId: "admin",
        type: "password-changed",
        title: "Password changed",
        message: "Your administrator password has been changed successfully.",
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

  // REQUEST PASSWORD RESET — DEMO ONLY

  function requestPasswordReset(loginType, email) {
    if (user || authLock.current) {
      return {
        success: false,
        message: "Password recovery is currently unavailable",
      };
    }

    passwordResetRef.current = null;

    const cleanEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (loginType !== "admin" && loginType !== "customer") {
      return {
        success: false,
        message: "Invalid account type",
      };
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return {
        success: false,
        message: "Enter a valid email address",
      };
    }

    let account;

    if (loginType === "admin") {
      const matchingAdmins = adminAccounts.filter(
        (admin) => admin.email?.trim().toLowerCase() === cleanEmail,
      );

      if (matchingAdmins.length === 1) {
        account = matchingAdmins[0];
      }
    } else {
      const matchingAccounts = accounts.filter(
        (item) => item.email?.trim().toLowerCase() === cleanEmail,
      );

      if (matchingAccounts.length === 1) {
        account = matchingAccounts[0];
      }
    }

    if (!account) {
      if (loginType === "admin") {
        logAdminAuth({
          action: "admin-password-reset-request",
          outcome: "failed",
          description: "Administrator password recovery account not found",
        });
      }

      return {
        success: false,
        message:
          "Unable to recover this account. Check your registered email or contact support.",
      };
    }

    if (account.status === "suspended") {
      if (loginType === "admin") {
        logAdminAuth({
          action: "admin-password-reset-request",
          outcome: "failed",
          description: "Password recovery denied for suspended account",
          target: {
            type: "admin",
            id: account.id,
            name: account.name,
          },
        });
      }

      return {
        success: false,
        message: "Your account is suspended. Please contact customer support.",
      };
    }

    const code = generateResetCode();
    const requestId = crypto.randomUUID();
    const expiresAt = Date.now() + RESET_CODE_EXPIRY;

    passwordResetRef.current = {
      requestId,
      loginType,
      email: cleanEmail,

      adminId: loginType === "admin" ? account.id : null,

      accountNumber: account.accountNumber || null,
      originalPassword: account.password,
      code,
      expiresAt,
      attempts: 0,
      verified: false,
    };

    {
      logAdminRecovery(
        passwordResetRef.current,
        "admin-password-reset-request",
        "success",
        "Administrator password recovery requested",
      );
    }

    return {
      success: true,
      message: "Demo verification code generated",
      requestId,
      demoCode: code,
      expiresAt,
    };
  }

  // VALIDATE PASSWORD RESET REQUEST

  function getValidResetRequest(requestId) {
    const request = passwordResetRef.current;

    if (user || !request || request.requestId !== requestId) {
      return {
        success: false,
        code: "RESET_INVALID",
        message: "Start a new password reset request",
      };
    }

    if (Date.now() >= request.expiresAt) {
      logAdminRecovery(
        request,
        "admin-password-reset-expired",
        "failed",
        "Administrator password recovery request expired",
      );

      passwordResetRef.current = null;

      return {
        success: false,
        code: "RESET_EXPIRED",
        message: "Your verification code has expired. Request a new code.",
      };
    }

    return {
      success: true,
      request,
    };
  }

  // VERIFY PASSWORD RESET CODE

  function verifyPasswordResetCode(requestId, code) {
    const validation = getValidResetRequest(requestId);

    if (!validation.success) {
      return validation;
    }

    const request = validation.request;

    if (request.verified) {
      return {
        success: true,
        message: "Verification already completed",
      };
    }

    if (typeof code !== "string" || !/^\d{6}$/.test(code)) {
      return {
        success: false,
        message: "Enter the six-digit verification code",
      };
    }

    if (request.code !== code) {
      request.attempts += 1;

      const remainingAttempts = MAX_RESET_ATTEMPTS - request.attempts;

      logAdminRecovery(
        request,
        "admin-password-reset-verification",
        "failed",
        remainingAttempts <= 0
          ? "Password recovery locked after too many incorrect attempts"
          : "Incorrect password recovery verification code",
      );

      if (remainingAttempts <= 0) {
        passwordResetRef.current = null;

        return {
          success: false,
          code: "RESET_LOCKED",
          message: "Too many incorrect attempts. Request a new code.",
        };
      }

      return {
        success: false,
        message: `Incorrect code. ${remainingAttempts} ${
          remainingAttempts === 1 ? "attempt" : "attempts"
        } remaining.`,
      };
    }

    request.verified = true;
    request.code = null;

    logAdminRecovery(
      request,
      "admin-password-reset-verification",
      "success",
      "Administrator password recovery verification completed",
    );

    return {
      success: true,
      message: "Verification successful",
    };
  }

  // RESET PASSWORD — DEMO ONLY

  function resetPassword(requestId, newPassword, confirmPassword) {
    const validation = getValidResetRequest(requestId);

    if (!validation.success) {
      return validation;
    }

    const request = validation.request;

    if (!request.verified) {
      logAdminRecovery(
        request,
        "admin-password-reset",
        "failed",
        "Password reset attempted before verification",
      );

      return {
        success: false,
        message: "Verify your reset code first",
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

    if (newPassword !== confirmPassword) {
      return {
        success: false,
        message: "Passwords do not match",
      };
    }

    const account =
      request.loginType === "admin"
        ? getAdminById(adminAccounts, request.adminId)
        : getAccount(request.accountNumber);

    if (
      !account ||
      account.email?.trim().toLowerCase() !== request.email ||
      account.password !== request.originalPassword ||
      account.status === "suspended"
    ) {
      logAdminRecovery(
        request,
        "admin-password-reset",
        "failed",
        "Account information changed or recovery became unavailable",
      );

      passwordResetRef.current = null;

      return {
        success: false,
        code: "RESET_INVALID",
        message:
          "Account information has changed or recovery is unavailable. Start a new request or contact support.",
      };
    }

    if (newPassword === account.password) {
      return {
        success: false,
        message: "New password must differ from your previous password",
      };
    }

    // ADMIN PASSWORD RESET

    if (request.loginType === "admin") {
      saveAdminAccount({
        ...account,
        password: newPassword,
      });

      logAdminRecovery(
        request,
        "admin-password-reset",
        "success",
        "Administrator password reset successfully",
      );

      addNotification({
        recipientId: "admin",
        type: "password-changed",
        title: "Password reset",
        message: "Your administrator password has been reset successfully.",
      });
    } else {
      // CUSTOMER PASSWORD RESET

      const result = updateAccountPassword(
        request.accountNumber,
        account.password,
        newPassword,
      );

      if (!result.success) {
        return result;
      }
    }

    passwordResetRef.current = null;

    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);

    return {
      success: true,
      message: "Password reset successfully. Log in with your new password.",
    };
  }

  // CANCEL PASSWORD RESET

  function cancelPasswordReset() {
    const request = passwordResetRef.current;

    logAdminRecovery(
      request,
      "admin-password-reset-cancelled",
      "cancelled",
      "Administrator password recovery cancelled",
    );

    passwordResetRef.current = null;
  }

  // LOGOUT

  async function logout() {
    if (authLock.current) return;

    authLock.current = true;
    setIsLoggingOut(true);

    const currentUser = user;

    try {
      await delay(500);

      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);

      passwordResetRef.current = null;

      setUser(null);
      if (currentUser && currentUser.role !== "admin") {
        logActivity({
          actor: currentUser,
          action: "customer-logout",
          category: "authentication",
          description: "Customer signed out",
        });
      }

      if (currentUser?.role === "admin") {
        logAdminAuth({
          admin: currentUser,
          action: "admin-logout",
          description: "Administrator signed out successfully",
          target: {
            type: "admin",
            id: currentUser.id,
            name: currentUser.name,
          },
        });
      }
    } finally {
      authLock.current = false;
      setIsLoggingOut(false);
    }
  }

  async function auditedCustomerLogin(...args) {
    const result = await loginCustomer(...args);
    const account = accounts.find(
      (item) =>
        item.email?.trim().toLowerCase() ===
        String(args[0] || "")
          .trim()
          .toLowerCase(),
    );
    logActivity({
      actor: result.success
        ? {
            name: account?.name,
            accountNumber: account?.accountNumber,
            role: account?.type,
          }
        : { role: "customer" },
      target: account
        ? {
            type: "customer",
            name: account.name,
            accountNumber: account.accountNumber,
          }
        : null,
      action: "customer-login",
      category: "authentication",
      outcome: result.success ? "success" : "failed",
      description: result.success
        ? "Customer signed in"
        : "Customer sign-in unsuccessful",
    });
    return result;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isAuthenticating,
        isLoggingOut,
        isChecker,
        loginAdmin,
        loginCustomer: auditedCustomerLogin,
        getRememberedIdentifier,
        getProfile,
        updateProfile,
        changePassword,
        requestPasswordReset,
        verifyPasswordResetCode,
        resetPassword,
        cancelPasswordReset,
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
