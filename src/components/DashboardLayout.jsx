import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu } from "lucide-react";
import Sidebar from "./Sidebar";
import Logo from "./Logo";

const SIDEBAR_KEY = "ledgr-sidebar-collapsed";

function DashboardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(
    () => localStorage.getItem(SIDEBAR_KEY) === "true",
  );

  function openSidebar() {
    setIsSidebarOpen(true);
  }

  function closeSidebar() {
    setIsSidebarOpen(false);
  }

  function toggleSidebar() {
    const nextState = !isSidebarCollapsed;

    setIsSidebarCollapsed(nextState);
    localStorage.setItem(SIDEBAR_KEY, String(nextState));
  }

  return (
    <div
      className={`dashboard-layout ${
        isSidebarCollapsed ? "dashboard-layout-collapsed" : ""
      }`}
    >
      {/* SIDEBAR */}

      <Sidebar
        isOpen={isSidebarOpen}
        isCollapsed={isSidebarCollapsed}
        onClose={closeSidebar}
        onToggle={toggleSidebar}
      />

      {/* MOBILE OVERLAY */}

      {isSidebarOpen && (
        <button
          className="sidebar-overlay"
          type="button"
          onClick={closeSidebar}
          aria-label="Close navigation menu"
        />
      )}

      {/* MAIN CONTENT */}

      <div className="dashboard-main">
        {/* MOBILE HEADER */}

        <header className="dashboard-mobile-header">
          <Logo size={32} />

          <button
            className="sidebar-menu-button"
            type="button"
            onClick={openSidebar}
            aria-label="Open navigation menu"
            aria-expanded={isSidebarOpen}
          >
            <Menu className="sidebar-menu-icon" size={24} />
          </button>
        </header>

        {/* PAGE CONTENT */}

        <div className="dashboard-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;