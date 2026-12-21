import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Snowflake,
  ShieldAlert,
  ShieldCheck,
  CheckCheck,
  BellOff,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationsContext";
import "./NotificationDropdown.css";

const notificationIcons = {
  deposit: ArrowDownLeft,
  withdraw: ArrowUpRight,
  "admin-credit": ArrowDownLeft,
  "admin-debit": ArrowUpRight,
  "transfer-sent": ArrowUpRight,
  "transfer-received": ArrowDownLeft,
  "internal-transfer": ArrowLeftRight,
  "account-frozen": Snowflake,
  "account-suspended": ShieldAlert,
  "account-active": ShieldCheck,
};

// FORMAT NOTIFICATION DATE

function formatNotificationDate(date) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(new Date(date));
}

function NotificationDropdown() {
  const { user } = useAuth();

  const {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    getPreferences,
  } = useNotifications();

  const [isOpen, setIsOpen] = useState(false);

  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);

  // IDENTIFY NOTIFICATION RECIPIENT

  const recipientId =
    user?.role === "admin"
      ? "admin"
      : user?.accountNumber;

  const notificationsPath =
    user?.role === "admin"
      ? "/admin/dashboard/notifications"
      : "/dashboard/notifications";

  const notifications = getNotifications(recipientId);
  const unreadCount = getUnreadCount(recipientId);

  // GET NOTIFICATION PREFERENCES

  const preferences = getPreferences(recipientId);

  const showNotificationBadge =
    preferences.showBadge && unreadCount > 0;

  const recentNotifications = notifications.slice(0, 5);

  // CLOSE DROPDOWN

  useEffect(() => {
    if (!isOpen) return;

    function handleOutsideClick(event) {
      if (!dropdownRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [isOpen]);

  // MARK INDIVIDUAL NOTIFICATION AS READ

  function handleNotificationClick(notificationId) {
    markAsRead(recipientId, notificationId);
  }

  // MARK ALL NOTIFICATIONS AS READ

  function handleMarkAllAsRead() {
    markAllAsRead(recipientId);
  }

  return (
    <div
      className="notification-dropdown"
      ref={dropdownRef}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
    >
      {/* NOTIFICATION TRIGGER */}

      <button
        ref={triggerRef}
        type="button"
        className={`header-notification-button ${
          isOpen ? "notification-button-open" : ""
        }`}
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={
          preferences.showBadge
            ? `Notifications, ${unreadCount} unread`
            : "Notifications"
        }
        aria-expanded={isOpen}
        aria-controls={
          isOpen ? "notification-dropdown-menu" : undefined
        }
      >
        <Bell
          size={22}
          className="header-notification-icon"
          aria-hidden="true"
        />

        {showNotificationBadge && (
          <span
            className="notification-count"
            aria-hidden="true"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* NOTIFICATION DROPDOWN */}

      {isOpen && (
        <section
          id="notification-dropdown-menu"
          className="notification-dropdown-menu"
          aria-label="Recent notifications"
        >
          {/* DROPDOWN HEADER */}

          <div className="notification-dropdown-header">
            <div className="notification-dropdown-heading">
              <h3 className="notification-dropdown-title">
                Notifications
              </h3>

              <p className="notification-dropdown-description">
                {unreadCount > 0
                  ? `You have ${unreadCount} unread ${
                      unreadCount === 1
                        ? "notification"
                        : "notifications"
                    }`
                  : "You're all caught up"}
              </p>
            </div>

            <button
              type="button"
              className="notification-mark-all"
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0}
              title="Mark all as read"
            >
              <CheckCheck
                size={16}
                className="notification-mark-all-icon"
                aria-hidden="true"
              />

              <span className="notification-mark-all-label">
                Mark all as read
              </span>
            </button>
          </div>

          {/* NOTIFICATION LIST */}

          <div className="notification-list">
            {recentNotifications.length > 0 ? (
              recentNotifications.map((notification) => {
                const Icon =
                  notificationIcons[notification.type] || Bell;

                return (
                  <button
                    key={notification.id}
                    type="button"
                    className={`notification-item ${
                      !notification.isRead
                        ? "notification-unread"
                        : ""
                    }`}
                    onClick={() =>
                      handleNotificationClick(notification.id)
                    }
                    aria-label={`${
                      notification.isRead ? "Read" : "Unread"
                    }: ${notification.title}. ${notification.message}`}
                  >
                    <span
                      className={`notification-item-icon notification-icon-${notification.type}`}
                    >
                      <Icon size={20} aria-hidden="true" />
                    </span>

                    <span className="notification-item-content">
                      <span className="notification-item-title">
                        {notification.title}
                      </span>

                      <span className="notification-item-message">
                        {notification.message}
                      </span>

                      <time
                        className="notification-item-date"
                        dateTime={notification.date}
                      >
                        {formatNotificationDate(notification.date)}
                      </time>
                    </span>

                    {!notification.isRead && (
                      <span
                        className="notification-unread-dot"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })
            ) : (
              <div className="notification-empty-state">
                <BellOff
                  size={32}
                  className="notification-empty-icon"
                  aria-hidden="true"
                />

                <h4 className="notification-empty-title">
                  No notifications yet
                </h4>

                <p className="notification-empty-description">
                  Your account updates and transaction alerts
                  will appear here.
                </p>
              </div>
            )}
          </div>

          {/* DROPDOWN FOOTER */}

          <div className="notification-dropdown-footer">
            <Link
              to={notificationsPath}
              className="notification-view-all"
              onClick={() => setIsOpen(false)}
            >
              View all notifications
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}

export default NotificationDropdown;