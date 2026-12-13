import { createContext, useContext, useState, useEffect } from "react";

const NotificationsContext = createContext();

const NOTIFICATIONS_KEY = "ledgr-notifications";
const PREFERENCES_KEY = "ledgr-notification-preferences";

const DEFAULT_PREFERENCES = {
  transactions: true,
  accountActivity: true,
  showBadge: true,
};

const TRANSACTION_TYPES = [
  "deposit",
  "withdraw",
  "admin-credit",
  "admin-debit",
  "transfer-sent",
  "transfer-received",
  "internal-transfer",
  "external-transfer",
];

// LOAD NOTIFICATIONS

function loadNotifications() {
  try {
    const stored = localStorage.getItem(NOTIFICATIONS_KEY);

    const notifications = JSON.parse(stored || "[]");

    return Array.isArray(notifications) ? notifications : [];
  } catch {
    return [];
  }
}

// LOAD NOTIFICATION PREFERENCES

function loadPreferences() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(PREFERENCES_KEY) || "{}"
    );

    return stored &&
      typeof stored === "object" &&
      !Array.isArray(stored)
      ? stored
      : {};
  } catch {
    return {};
  }
}

export function NotificationsProvider({ children }) {
  const [notifications, setNotifications] =
    useState(loadNotifications);

  const [preferences, setPreferences] =
    useState(loadPreferences);

  // SAVE NOTIFICATIONS

  useEffect(() => {
    localStorage.setItem(
      NOTIFICATIONS_KEY,
      JSON.stringify(notifications)
    );
  }, [notifications]);

  // SAVE NOTIFICATION PREFERENCES

  useEffect(() => {
    localStorage.setItem(
      PREFERENCES_KEY,
      JSON.stringify(preferences)
    );
  }, [preferences]);

  // GET NOTIFICATION PREFERENCES

  function getPreferences(recipientId) {
    return {
      ...DEFAULT_PREFERENCES,
      ...preferences[recipientId],
    };
  }

  // UPDATE NOTIFICATION PREFERENCES

  function updatePreferences(recipientId, changes) {
    if (!recipientId) return;

    setPreferences((previous) => ({
      ...previous,
      [recipientId]: {
        ...DEFAULT_PREFERENCES,
        ...previous[recipientId],
        ...changes,
      },
    }));
  }

  // CHECK WHETHER NOTIFICATION IS ENABLED

  function isNotificationEnabled(recipientId, type) {
    const settings = getPreferences(recipientId);

    if (TRANSACTION_TYPES.includes(type)) {
      return settings.transactions;
    }

    if (type === "profile-updated") {
      return settings.accountActivity;
    }

    return true;
  }

  // ADD NOTIFICATION

  function addNotification({
    recipientId,
    type,
    title,
    message,
    reference = null,
  }) {
    if (!isNotificationEnabled(recipientId, type)) {
      return null;
    }

    const notification = {
      id: crypto.randomUUID(),
      recipientId,
      type,
      title,
      message,
      reference,
      isRead: false,
      date: new Date().toISOString(),
    };

    setNotifications((previous) => [
      notification,
      ...previous,
    ]);

    return notification;
  }

  // GET NOTIFICATIONS

  function getNotifications(recipientId) {
    return notifications.filter(
      (notification) =>
        notification.recipientId === recipientId
    );
  }

  // GET UNREAD COUNT

  function getUnreadCount(recipientId) {
    return notifications.filter(
      (notification) =>
        notification.recipientId === recipientId &&
        !notification.isRead
    ).length;
  }

  // MARK AS READ

  function markAsRead(recipientId, notificationId) {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === notificationId &&
        notification.recipientId === recipientId
          ? { ...notification, isRead: true }
          : notification
      )
    );
  }

  // MARK ALL AS READ

  function markAllAsRead(recipientId) {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.recipientId === recipientId
          ? { ...notification, isRead: true }
          : notification
      )
    );
  }

  return (
    <NotificationsContext.Provider
      value={{
        addNotification,
        getNotifications,
        getUnreadCount,
        markAsRead,
        markAllAsRead,
        getPreferences,
        updatePreferences,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationsContext);
}