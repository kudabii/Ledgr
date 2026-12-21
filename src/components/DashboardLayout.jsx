import { Suspense, useState, useEffect } from "react";
import {
  Outlet,
  useLocation,
  matchPath,
} from "react-router-dom";
import { Menu } from "lucide-react";

import { useAuth } from "../context/AuthContext";

import Sidebar from "./Sidebar";
import Logo from "./Logo";
import NotificationDropdown from "./NotificationDropdown";
import ProfileDropdown from "./ProfileDropdown";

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

import {
  AdminAnalyticsSkeleton,
  AdminApprovalsSkeleton,
  AdminAuditLogsSkeleton,
  InvoicesPageSkeleton,
  BulkPaymentsPageSkeleton,
  AdminTransactionsSkeleton,
  CustomerTransactionsSkeleton,
} from "./DashboardRouteSkeletons";

import "./DashboardLayout.css";

const SIDEBAR_KEY = "ledgr-sidebar-collapsed";
const MOBILE_QUERY = "(max-width: 768px)";

// ROUTE-SPECIFIC SKELETONS

const pageSkeletons = [
  ["/admin/dashboard", AdminDashboardSkeleton],
  ["/admin/dashboard/customers", AdminCustomersSkeleton],
  ["/admin/dashboard/customers/:accountNumber", AdminCustomerDetailsSkeleton],
  ["/admin/dashboard/transactions", AdminTransactionsSkeleton],
  ["/admin/dashboard/analytics", AdminAnalyticsSkeleton],
  ["/admin/dashboard/approvals", AdminApprovalsSkeleton],
  ["/admin/dashboard/audit-logs", AdminAuditLogsSkeleton],
  ["/admin/dashboard/notifications", NotificationsPageSkeleton],
  ["/admin/dashboard/profile", ProfilePageSkeleton],
  ["/admin/dashboard/settings", SettingsPageSkeleton],
  ["/admin/dashboard/change-password", ChangePasswordPageSkeleton],
  ["/dashboard", CustomerDashboardSkeleton],
  ["/dashboard/transactions", CustomerTransactionsSkeleton],
  ["/dashboard/statements", StatementsPageSkeleton],
  ["/dashboard/notifications", NotificationsPageSkeleton],
  ["/dashboard/profile", ProfilePageSkeleton],
  ["/dashboard/settings", SettingsPageSkeleton],
  ["/dashboard/change-password", ChangePasswordPageSkeleton],
  ["/dashboard/transaction-pin", TransactionPinPageSkeleton],
  ["/dashboard/invoices", InvoicesPageSkeleton],
  ["/dashboard/bulk-payments", BulkPaymentsPageSkeleton],
  ["/dashboard/cash-flow", CashFlowPageSkeleton],
];

function DashboardPageSkeleton({ pathname, role }) {
  const match = pageSkeletons.find(([path]) =>
    matchPath({ path, end: true }, pathname),
  );

  if (match) {
    const PageSkeleton = match[1];

    return <PageSkeleton isBusiness={role === "business"} />;
  }

  return role === "admin" ? (
    <AdminDashboardSkeleton />
  ) : (
    <CustomerDashboardSkeleton isBusiness={role === "business"} />
  );
}

function DashboardPageContent({ pathname, role }) {
  return (
    <Suspense
      key={pathname}
      fallback={
        <DashboardPageSkeleton pathname={pathname} role={role} />
      }
    >
      <Outlet />
    </Suspense>
  );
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
