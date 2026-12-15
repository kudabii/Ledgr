import { useState, useEffect } from "react";
import {
  Outlet,
  useLocation,
  matchPath,
} from "react-router-dom";
import { Menu } from "lucide-react";

import { useAuth } from "../context/AuthContext";

import Sidebar from "./Sidebar";
import Logo from "./Logo";
import Loader from "./Loader";
import DashboardHeader from "./DashboardHeader";
import NotificationDropdown from "./NotificationDropdown";
import ProfileDropdown from "./ProfileDropdown";

import TableSkeleton from "./TableSkeleton";
import AdminDashboardSkeleton from "./AdminDashboardSkeleton";
import AdminCustomersSkeleton from "./AdminCustomersSkeleton";
import CustomerDashboardSkeleton from "./CustomerDashboardSkeleton";
import AdminCustomerDetailsSkeleton from "./AdminCustomerDetailsSkeleton";
import NotificationsPageSkeleton from "./NotificationsPageSkeleton";
import ProfilePageSkeleton from "./ProfilePageSkeleton";
import SettingsPageSkeleton from "./SettingsPageSkeleton";
import ChangePasswordPageSkeleton from "./ChangePasswordPageSkeleton";
import StatementsPageSkeleton from "./StatementsPageSkeleton";
import TransactionPinPageSkeleton from "./TransactionPinPageSkeleton";
import CashFlowPageSkeleton from "./CashFlowPageSkeleton";

import "./DashboardLayout.css";

const SIDEBAR_KEY = "ledgr-sidebar-collapsed";
const MOBILE_QUERY = "(max-width: 768px)";

// DASHBOARD PAGE LOADING

function DashboardPageContent({ pathname, role }) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 600);

    return () => clearTimeout(timer);
  }, []);

  const isAdminDashboard =
    pathname === "/admin/dashboard";

  const isCustomerDashboard =
    pathname === "/dashboard";

  const isAdminCustomers =
    pathname === "/admin/dashboard/customers";

  const isAdminCustomerDetails = matchPath(
    "/admin/dashboard/customers/:accountNumber",
    pathname,
  );

  const isTransactionsPage =
    pathname === "/admin/dashboard/transactions" ||
    pathname === "/dashboard/transactions";

  const isNotificationsPage =
    pathname === "/admin/dashboard/notifications" ||
    pathname === "/dashboard/notifications";

  const isProfilePage =
    pathname === "/admin/dashboard/profile" ||
    pathname === "/dashboard/profile";

  const isSettingsPage =
    pathname === "/admin/dashboard/settings" ||
    pathname === "/dashboard/settings";

  const isChangePasswordPage =
    pathname === "/admin/dashboard/change-password" ||
    pathname === "/dashboard/change-password";

  const isStatementsPage =
    pathname === "/dashboard/statements";

  const isTransactionPinPage =
    pathname === "/dashboard/transaction-pin";

  const isCashFlowPage =
    pathname === "/dashboard/cash-flow" &&
    role === "business";

  // PAGE SKELETONS

  if (isLoading) {
    if (isAdminDashboard) {
      return <AdminDashboardSkeleton />;
    }

    if (isCustomerDashboard) {
      return <CustomerDashboardSkeleton />;
    }

    if (isAdminCustomers) {
      return <AdminCustomersSkeleton />;
    }

    if (isAdminCustomerDetails) {
      return <AdminCustomerDetailsSkeleton />;
    }

    if (isTransactionsPage) {
      return (
        <main className="transactions-page">
          <DashboardHeader title="Transactions" />
          <TableSkeleton />
        </main>
      );
    }

    if (isNotificationsPage) {
      return <NotificationsPageSkeleton />;
    }

    if (isProfilePage) {
      return <ProfilePageSkeleton />;
    }

    if (isSettingsPage) {
      return <SettingsPageSkeleton />;
    }

    if (isChangePasswordPage) {
      return <ChangePasswordPageSkeleton />;
    }

    if (isStatementsPage) {
      return <StatementsPageSkeleton />;
    }

    if (isTransactionPinPage) {
      return <TransactionPinPageSkeleton />;
    }

    if (isCashFlowPage) {
      return <CashFlowPageSkeleton />;
    }

    return (
      <Loader
        size={28}
        text="Loading..."
        fullPage
      />
    );
  }

  return <Outlet />;
}

// DASHBOARD LAYOUT

function DashboardLayout() {
  const { user } = useAuth();
  const location = useLocation();

  const [isSidebarOpen, setIsSidebarOpen] =
    useState(false);

  const [isSidebarCollapsed, setIsSidebarCollapsed] =
    useState(
      () => localStorage.getItem(SIDEBAR_KEY) !== "false",
    );

  // DETECT MOBILE VIEWPORT

  const [isMobile, setIsMobile] = useState(
    () => window.matchMedia(MOBILE_QUERY).matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_QUERY);

    function handleViewportChange(event) {
      setIsMobile(event.matches);
      setIsSidebarOpen(false);
    }

    mediaQuery.addEventListener(
      "change",
      handleViewportChange,
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleViewportChange,
      );
    };
  }, []);

  // COLLAPSED STATE APPLIES ONLY TO DESKTOP

  const isDesktopCollapsed =
    !isMobile && isSidebarCollapsed;

  // DASHBOARD HEADER TITLE

  const dashboardTitle =
    user?.role === "admin"
      ? "Admin Dashboard"
      : "Dashboard";

  // OPEN MOBILE SIDEBAR

  function handleOpenSidebar() {
    setIsSidebarOpen(true);
  }

  // CLOSE MOBILE SIDEBAR

  function handleCloseSidebar() {
    setIsSidebarOpen(false);
  }

  // TOGGLE DESKTOP SIDEBAR

  function handleToggleSidebar() {
    if (isMobile) return;

    const nextValue = !isSidebarCollapsed;

    setIsSidebarCollapsed(nextValue);

    localStorage.setItem(
      SIDEBAR_KEY,
      String(nextValue),
    );
  }

  return (
    <div
      className={`dashboard-layout dashboard-layout-rebrand ${
        isDesktopCollapsed
          ? "dashboard-layout-collapsed"
          : ""
      }`}
    >
      {/* SIDEBAR */}

      <Sidebar
        isOpen={isMobile && isSidebarOpen}
        isCollapsed={isDesktopCollapsed}
        onClose={handleCloseSidebar}
        onToggle={handleToggleSidebar}
      />

      {/* MOBILE SIDEBAR OVERLAY */}

      {isMobile && isSidebarOpen && (
        <button
          className="sidebar-overlay"
          type="button"
          onClick={handleCloseSidebar}
          aria-label="Close navigation menu"
        />
      )}

      {/* DASHBOARD WORKSPACE */}

      <div className="dashboard-workspace">
        {/* GLOBAL DASHBOARD HEADER */}

        <header className="dashboard-global-header">
          {/* HEADER LEFT SECTION */}

          <div className="dashboard-global-brand">
            {isMobile ? (
              <>
                <button
                  className="dashboard-global-menu-button"
                  type="button"
                  onClick={handleOpenSidebar}
                  aria-label="Open navigation menu"
                  aria-expanded={isSidebarOpen}
                  aria-controls="sidebar-navigation"
                >
                  <Menu size={24} aria-hidden="true" />
                </button>

                <div className="dashboard-global-logo">
                  <Logo size={30} />
                </div>
              </>
            ) : (
              <span className="dashboard-global-title">
                {dashboardTitle}
              </span>
            )}
          </div>

          {/* HEADER RIGHT SECTION */}

          <div className="dashboard-global-actions">
            <div className="dashboard-global-account-actions">
              <NotificationDropdown />
              <ProfileDropdown />
            </div>
          </div>
        </header>

        {/* DASHBOARD MAIN */}

        <div className="dashboard-main">
          <div className="dashboard-content">
            <DashboardPageContent
              key={location.pathname}
              pathname={location.pathname}
              role={user?.role}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;