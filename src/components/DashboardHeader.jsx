import { Bell, ChevronDown } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function DashboardHeader({ title, description }) {
  const { user } = useAuth();

  const initials = (user.name || "Administrator")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0).toUpperCase())
    .join("");

  return (
    <header className="dashboard-header">
      <div className="dashboard-header-heading">
        <h1 className="dashboard-header-title">
          {title}
        </h1>

        {description && (
          <p className="dashboard-header-description">
            {description}
          </p>
        )}
      </div>

      <div className="dashboard-header-actions">
        <button
          className="header-notification-button"
          type="button"
          aria-label="Notifications"
          disabled
        >
          <Bell className="header-notification-icon" size={22} />
        </button>

        <button
          className="header-profile-button"
          type="button"
          aria-label="Open profile menu"
          disabled
        >
          <span className="dashboard-header-avatar">
            {initials}
          </span>

          <ChevronDown
            className="header-profile-chevron"
            size={16}
          />
        </button>
      </div>
    </header>
  );
}

export default DashboardHeader;