import { NavLink } from "react-router-dom";
import { LogOut, X, ChevronLeft } from "lucide-react";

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

  const navigation = getNavigation(user.role);

  const displayName = user.name || "User";

  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  const accountDescription =
    user.email || ROLE_LABELS[user.role] || "Ledgr account";

  // SEPARATE MAIN AND SECONDARY NAVIGATION

  const mainNavigation = navigation.filter(
    (item) => item.label.toLowerCase() !== "settings",
  );

  const secondaryNavigation = navigation.filter(
    (item) => item.label.toLowerCase() === "settings",
  );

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
      className={`sidebar sidebar-floating ${
        isOpen ? "sidebar-open" : ""
      } ${isCollapsed ? "sidebar-collapsed" : ""} ${
        isLoggingOut ? "sidebar-processing" : ""
      }`}
      aria-busy={isLoggingOut}
    >
      {/* SIDEBAR HEADER */}

      <header className="sidebar-header">
        <div className="sidebar-brand">
          {isCollapsed ? (
            <button
              className="sidebar-brand-toggle"
              type="button"
              onClick={onToggle}
              disabled={isLoggingOut}
              aria-label="Expand sidebar"
              aria-expanded={false}
              title="Expand sidebar"
            >
              <Logo size={36} />
            </button>
          ) : (
            <Logo size={36} />
          )}
        </div>

        {!isCollapsed && (
          <button
            className="sidebar-collapse-button"
            type="button"
            onClick={onToggle}
            disabled={isLoggingOut}
            aria-label="Collapse sidebar"
            aria-expanded={true}
            title="Collapse sidebar"
          >
            <ChevronLeft
              className="sidebar-collapse-icon"
              size={20}
              aria-hidden="true"
            />
          </button>
        )}

        <button
          className="sidebar-close-button"
          type="button"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <X className="sidebar-close-icon" size={22} />
        </button>
      </header>

      {/* MAIN NAVIGATION PILL */}

      <nav
        className="sidebar-navigation"
        aria-label="Dashboard navigation"
      >
        {mainNavigation.map(renderNavigationLink)}
      </nav>

      {/* SIDEBAR FOOTER */}

      <footer className="sidebar-footer">
        <nav
          className="sidebar-secondary-navigation"
          aria-label="Account navigation"
        >
          {secondaryNavigation.map(renderNavigationLink)}

          <button
            className={`sidebar-link sidebar-logout-button ${
              isLoggingOut ? "btn-loading" : ""
            }`}
            type="button"
            onClick={logout}
            disabled={isLoggingOut}
            aria-label={isLoggingOut ? "Logging out" : "Logout"}
            title={isLoggingOut ? "Logging out..." : "Logout"}
          >
            {isLoggingOut ? (
              <Loader
                size={20}
                className="sidebar-logout-loader"
              />
            ) : (
              <LogOut
                className="sidebar-logout-icon"
                size={20}
                aria-hidden="true"
              />
            )}

            <span className="sidebar-link-label">
              {isLoggingOut ? "Logging out..." : "Logout"}
            </span>
          </button>
        </nav>

        {/* USER PROFILE */}

        <div className="sidebar-user-profile">
          <div
            className="sidebar-user-avatar"
            title={displayName}
            aria-hidden="true"
          >
            {initials}
          </div>

          <div className="sidebar-user-details">
            <span
              className="sidebar-user-name"
              title={displayName}
            >
              {displayName}
            </span>

            <span
              className="sidebar-user-description"
              title={accountDescription}
            >
              {accountDescription}
            </span>
          </div>
        </div>
      </footer>
    </aside>
  );
}

export default Sidebar;