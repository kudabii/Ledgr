import { NavLink } from "react-router-dom";
import {
  LogOut,
  X,
  ChevronRight,
  Settings,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { getNavigation } from "../data/navigation";

import Logo from "./Logo";
import Loader from "./Loader";

import "./Sidebar.css";

const ROLE_LABELS = {
  admin: "Admin account",
  individual: "Personal account",
  business: "Business account",
};

function Sidebar({ isOpen, isCollapsed, onClose, onToggle }) {
  const { user, logout, isLoggingOut } = useAuth();

  const navigation = getNavigation(user.role, user.adminRole);

  const displayName = user.name || "User";

  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  const accountDescription =
    user.role === "admin"
      ? user.adminRole === "checker"
        ? "Senior Admin · Checker"
        : "Admin · Maker"
      : ROLE_LABELS[user.role] || "Ledgr account";

  // NAVIGATION GROUPS

  const mainNavigation = navigation.filter(
    (item) => item.label.toLowerCase() !== "settings",
  );

  const settingsNavigation = navigation.find(
    (item) => item.label.toLowerCase() === "settings",
  ) || {
    label: "Settings",
    path:
      user.role === "admin"
        ? "/admin/dashboard/settings"
        : "/dashboard/settings",
    icon: Settings,
  };

  // HANDLE NAVIGATION

  function handleNavigation(event) {
    if (isLoggingOut) {
      event.preventDefault();
      return;
    }

    onClose();
  }

  // RENDER NAVIGATION LINK

  function renderNavigationLink({ label, path, icon: Icon, end }) {
    return (
      <NavLink
        key={path}
        to={path}
        end={end}
        onClick={handleNavigation}
        aria-label={label}
        aria-disabled={isLoggingOut}
        tabIndex={isLoggingOut ? -1 : undefined}
        title={isCollapsed ? label : undefined}
        className={({ isActive }) =>
          `sidebar-link ${
            isActive ? "sidebar-link-active" : ""
          } ${isLoggingOut ? "sidebar-link-disabled" : ""}`
        }
      >
        <Icon
          className="sidebar-link-icon"
          size={20}
          aria-hidden="true"
        />

        <span className="sidebar-link-label">{label}</span>
      </NavLink>
    );
  }

  return (
    <aside
      className={`sidebar sidebar-fixed ${
        isOpen ? "sidebar-open" : ""
      } ${isCollapsed ? "sidebar-collapsed" : ""} ${
        isLoggingOut ? "sidebar-processing" : ""
      }`}
      aria-busy={isLoggingOut}
    >
      {/* SIDEBAR HEADER */}

      <header className="sidebar-header">
        <div className="sidebar-brand">
          <Logo size={30} />
        </div>

        {/* DESKTOP SIDEBAR TOGGLE */}

        <button
          className="sidebar-navigation-toggle"
          type="button"
          onClick={onToggle}
          disabled={isLoggingOut}
          aria-label={
            isCollapsed ? "Expand sidebar" : "Collapse sidebar"
          }
          aria-expanded={!isCollapsed}
          aria-controls="sidebar-navigation"
          title={
            isCollapsed ? "Expand sidebar" : "Collapse sidebar"
          }
        >
          <ChevronRight
            className="sidebar-toggle-icon"
            size={18}
            aria-hidden="true"
          />
        </button>

        {/* MOBILE CLOSE BUTTON */}

        <button
          className="sidebar-close-button"
          type="button"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <X
            className="sidebar-close-icon"
            size={22}
            aria-hidden="true"
          />
        </button>
      </header>

      {/* UNIFIED NAVIGATION */}

      <nav
        id="sidebar-navigation"
        className="sidebar-navigation"
        aria-label="Dashboard navigation"
      >
        {/* MAIN NAVIGATION */}

        {mainNavigation.map(renderNavigationLink)}

        {/* NAVIGATION DIVIDER */}

        <div
          className="sidebar-navigation-divider"
          aria-hidden="true"
        />

        {/* BOTTOM NAVIGATION */}

        <div className="sidebar-bottom-section">
          <div className="sidebar-settings-row">
            {renderNavigationLink(settingsNavigation)}
          </div>

          {/* PROFILE AND LOGOUT */}

          <div className="sidebar-account-row">
            <div className="sidebar-account-profile">
              <div
                className="sidebar-account-avatar"
                title={displayName}
                aria-hidden="true"
              >
                {initials}
              </div>

              <div className="sidebar-account-details">
                <span
                  className="sidebar-account-name"
                  title={displayName}
                >
                  {displayName}
                </span>

                <span
                  className="sidebar-account-description"
                  title={accountDescription}
                >
                  {accountDescription}
                </span>
              </div>
            </div>

            <button
              className="sidebar-account-logout"
              type="button"
              onClick={logout}
              disabled={isLoggingOut}
              aria-label={
                isLoggingOut ? "Logging out" : "Logout"
              }
              title={
                isLoggingOut ? "Logging out..." : "Logout"
              }
            >
              {isLoggingOut ? (
                <Loader
                  size={20}
                  className="sidebar-logout-loader"
                />
              ) : (
                <LogOut size={20} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </nav>
    </aside>
  );
}

export default Sidebar;