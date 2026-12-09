import { NavLink } from "react-router-dom";
import { LogOut, X, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getNavigation } from "../data/navigation";
import Logo from "./Logo";

function Sidebar({ isOpen, isCollapsed, onClose, onToggle }) {
  const { user, logout } = useAuth();

  const navigation = getNavigation(user.role);

  const roleLabels = {
    admin: "Admin Workspace",
    individual: "Personal Banking",
    business: "Business Banking",
  };

  return (
    <aside
      className={`sidebar ${isOpen ? "sidebar-open" : ""} ${
        isCollapsed ? "sidebar-collapsed" : ""
      }`}
    >
      {/* SIDEBAR HEADER */}

      <header className="sidebar-header">
        <div className="sidebar-brand">
          <Logo size={36} />
        </div>

        <button
          className="sidebar-toggle-button"
          type="button"
          onClick={onToggle}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!isCollapsed}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? (
            <PanelLeftOpen className="sidebar-toggle-icon" size={22} />
          ) : (
            <PanelLeftClose className="sidebar-toggle-icon" size={22} />
          )}
        </button>

        <button
          className="sidebar-close-button"
          type="button"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <X className="sidebar-close-icon" size={22} />
        </button>
      </header>

      {/* ACCOUNT ROLE */}

      <div className="sidebar-role">
        <span className="sidebar-role-label">{roleLabels[user.role]}</span>
      </div>

      {/* NAVIGATION */}

      <nav className="sidebar-navigation" aria-label="Dashboard navigation">
        {navigation.map(({ label, path, icon: Icon, end }) => (
          <NavLink
            key={path}
            to={path}
            end={end}
            onClick={onClose}
            aria-label={label}
            title={isCollapsed ? label : undefined}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "sidebar-link-active" : ""}`
            }
          >
            <Icon className="sidebar-link-icon" size={20} />

            <span className="sidebar-link-label">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* SIDEBAR FOOTER */}

      <footer className="sidebar-footer">
        <button
          className="btn sidebar-logout-button"
          type="button"
          onClick={logout}
          aria-label="Logout"
          title={isCollapsed ? "Logout" : undefined}
        >
          <LogOut className="sidebar-logout-icon" size={20} />

          <span className="sidebar-logout-label">Logout</span>
        </button>
      </footer>
    </aside>
  );
}

export default Sidebar;
