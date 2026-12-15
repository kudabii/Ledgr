import { useSearchParams } from "react-router-dom";
import {
  Bell,
  BellOff,
  Search,
  SearchX,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Snowflake,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationsContext";
import useDebounce from "../hooks/useDebounce";
import DashboardHeader from "./DashboardHeader";
import Loader from "./Loader";
import "./NotificationsPage.css";

const NOTIFICATIONS_PER_PAGE = 10;

const FILTER_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Unread", value: "unread" },
  { label: "Read", value: "read" },
];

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

function formatNotificationDate(date) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(new Date(date));
}

function NotificationsPage() {
  const { user } = useAuth();

  const {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
  } = useNotifications();

  // URL FILTERS

  const [searchParams, setSearchParams] = useSearchParams();

  const filterParam = searchParams.get("filter");

  const filter = FILTER_OPTIONS.some(
    (option) => option.value === filterParam,
  )
    ? filterParam
    : "all";

  const search = searchParams.get("search") || "";

  const pageParam = Number(searchParams.get("page"));

  const currentPage =
    Number.isSafeInteger(pageParam) && pageParam > 0
      ? pageParam
      : 1;

  // UPDATE URL FILTERS

  function updateFilters(updates, replace = false) {
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous);

        Object.entries(updates).forEach(([key, value]) => {
          if (
            value === "" ||
            value == null ||
            (key === "filter" && value === "all") ||
            (key === "page" && value === 1)
          ) {
            params.delete(key);
          } else {
            params.set(key, String(value));
          }
        });

        return params;
      },
      { replace },
    );
  }

  function setCurrentPage(page) {
    updateFilters({ page });
  }

  const debouncedSearch = useDebounce(search, 300);
  const isSearching = search !== debouncedSearch;

  const recipientId =
    user?.role === "admin"
      ? "admin"
      : user?.accountNumber;

  const notifications = getNotifications(recipientId);
  const unreadCount = getUnreadCount(recipientId);
  const readCount = notifications.length - unreadCount;

  // FILTER NOTIFICATIONS

  const searchTerm = debouncedSearch.trim().toLowerCase();

  const filteredNotifications = notifications.filter(
    (notification) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "unread" && !notification.isRead) ||
        (filter === "read" && notification.isRead);

      const matchesSearch =
        notification.title.toLowerCase().includes(searchTerm) ||
        notification.message.toLowerCase().includes(searchTerm);

      return matchesFilter && matchesSearch;
    },
  );

  // PAGINATION

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredNotifications.length / NOTIFICATIONS_PER_PAGE,
    ),
  );

  const activePage = Math.min(currentPage, totalPages);

  const startIndex =
    (activePage - 1) * NOTIFICATIONS_PER_PAGE;

  const visibleNotifications = filteredNotifications.slice(
    startIndex,
    startIndex + NOTIFICATIONS_PER_PAGE,
  );

  // FILTER HANDLERS

  function handleFilterChange(value) {
    updateFilters({
      filter: value,
      page: 1,
    });
  }

  function handleSearchChange(event) {
    updateFilters(
      {
        search: event.target.value,
        page: 1,
      },
      true,
    );
  }

  function resetFilters() {
    updateFilters({
      filter: "all",
      search: "",
      page: 1,
    });
  }

  function handleMarkAllAsRead() {
    markAllAsRead(recipientId);
    setCurrentPage(1);
  }

  function getFilterCount(value) {
    if (value === "unread") return unreadCount;
    if (value === "read") return readCount;

    return notifications.length;
  }

  return (
    <main className="notifications-page">
      <DashboardHeader title="Notifications" />

      {/* PAGE HEADING */}

      <div className="notifications-page-heading">
        <div className="notifications-page-intro">
          <h2 className="notifications-page-title">
            Stay up to date
          </h2>

          <p className="notifications-page-description">
            View and manage your account updates and
            transaction alerts.
          </p>
        </div>

        <button
          type="button"
          className="btn notifications-mark-all-button"
          onClick={handleMarkAllAsRead}
          disabled={unreadCount === 0}
        >
          <CheckCheck
            size={18}
            className="notifications-mark-all-icon"
            aria-hidden="true"
          />

          <span className="notifications-mark-all-label">
            Mark all as read
          </span>
        </button>
      </div>

      {/* NOTIFICATION HISTORY */}

      <section className="notifications-history">
        <div className="notifications-toolbar">

          {/* FILTER TABS */}

          <div
            className="notifications-filter-tabs"
            role="group"
            aria-label="Filter notifications"
          >
            {FILTER_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`notifications-filter-tab ${
                  filter === option.value
                    ? "notifications-filter-active"
                    : ""
                }`}
                onClick={() =>
                  handleFilterChange(option.value)
                }
                aria-pressed={filter === option.value}
              >
                <span className="notifications-filter-label">
                  {option.label}
                </span>

                <span className="notifications-filter-count">
                  {getFilterCount(option.value)}
                </span>
              </button>
            ))}
          </div>

          {/* SEARCH */}

          <div className="notifications-search-wrapper">
            {isSearching ? (
              <Loader
                size={18}
                className="notifications-search-loader"
              />
            ) : (
              <Search
                size={18}
                className="notifications-search-icon"
                aria-hidden="true"
              />
            )}

            <input
              type="search"
              className="form-input notifications-search-input"
              placeholder="Search notifications..."
              value={search}
              onChange={handleSearchChange}
              aria-label="Search notifications"
            />
          </div>
        </div>

        {/* RESULTS */}

        <div
          className={`notifications-results ${
            isSearching ? "results-loading" : ""
          }`}
          aria-busy={isSearching}
          inert={isSearching}
        >
          {visibleNotifications.length > 0 ? (
            <div className="notifications-history-list">
              {visibleNotifications.map((notification) => {
                const Icon =
                  notificationIcons[notification.type] || Bell;

                return (
                  <button
                    key={notification.id}
                    type="button"
                    className={`notification-item notifications-history-item ${
                      !notification.isRead
                        ? "notification-unread"
                        : ""
                    }`}
                    onClick={() =>
                      markAsRead(recipientId, notification.id)
                    }
                    aria-label={`${
                      notification.isRead ? "Read" : "Unread"
                    }: ${notification.title}. ${notification.message}`}
                  >
                    <span
                      className={`notification-item-icon notification-icon-${notification.type}`}
                    >
                      <Icon size={22} aria-hidden="true" />
                    </span>

                    <span className="notification-item-content">
                      <span className="notification-item-title">
                        {notification.title}
                      </span>

                      <span className="notification-item-message">
                        {notification.message}
                      </span>
                    </span>

                    <span className="notifications-item-meta">
                      <time
                        className="notification-item-date"
                        dateTime={notification.date}
                      >
                        {formatNotificationDate(notification.date)}
                      </time>

                      {!notification.isRead && (
                        <span
                          className="notification-unread-dot"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="notifications-page-empty">
              {notifications.length === 0 ? (
                <BellOff
                  size={40}
                  className="notifications-page-empty-icon"
                  aria-hidden="true"
                />
              ) : (
                <SearchX
                  size={40}
                  className="notifications-page-empty-icon"
                  aria-hidden="true"
                />
              )}

              <h3 className="notifications-page-empty-title">
                {notifications.length === 0
                  ? "No notifications yet"
                  : "No matching notifications"}
              </h3>

              <p className="notifications-page-empty-description">
                {notifications.length === 0
                  ? "Your account updates and transaction alerts will appear here."
                  : "Try changing your search or notification filter."}
              </p>

              {notifications.length > 0 && (
                <button
                  type="button"
                  className="btn notifications-reset-button"
                  onClick={resetFilters}
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* PAGINATION */}

        {filteredNotifications.length > 0 && (
          <div className="notifications-pagination">
            <p
              className="notifications-pagination-info"
              aria-live="polite"
            >
              Showing {startIndex + 1}–
              {Math.min(
                startIndex + NOTIFICATIONS_PER_PAGE,
                filteredNotifications.length,
              )}{" "}
              of {filteredNotifications.length} notifications
            </p>

            <div className="notifications-pagination-controls">
              <button
                type="button"
                className="btn pagination-button"
                onClick={() =>
                  setCurrentPage(activePage - 1)
                }
                disabled={activePage === 1 || isSearching}
                aria-label="Previous page"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>

              <span className="notifications-page-number">
                {activePage} of {totalPages}
              </span>

              <button
                type="button"
                className="btn pagination-button"
                onClick={() =>
                  setCurrentPage(activePage + 1)
                }
                disabled={
                  activePage === totalPages || isSearching
                }
                aria-label="Next page"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export default NotificationsPage;