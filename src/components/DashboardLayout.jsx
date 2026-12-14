import { useState, useEffect } from "react";
import {
  Outlet,
  useLocation,
  matchPath,
} from "react-router-dom";
import { Menu, PanelLeft } from "lucide-react";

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

import "./DashboardLayout.css";

const SIDEBAR_KEY = "ledgr-sidebar-collapsed";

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
        isSidebarCollapsed
          ? "dashboard-layout-collapsed"
          : ""
      }`}
    >
      {/* GLOBAL DASHBOARD HEADER */}

      <header className="dashboard-global-header">
        <div className="dashboard-global-brand">
          <Logo size={30} />

          <button
            className="dashboard-desktop-toggle"
            type="button"
            onClick={handleToggleSidebar}
            aria-label={
              isSidebarCollapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
            aria-expanded={!isSidebarCollapsed}
          >
            <PanelLeft size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="dashboard-global-actions">
          <div className="dashboard-global-account-actions">
            <NotificationDropdown />
            <ProfileDropdown />
          </div>

          <span
            className="dashboard-global-divider"
            aria-hidden="true"
          />

          <button
            className="dashboard-global-menu-button"
            type="button"
            onClick={handleOpenSidebar}
            aria-label="Open navigation menu"
            aria-expanded={isSidebarOpen}
          >
            <Menu size={24} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* SIDEBAR */}

      <Sidebar
        isOpen={isSidebarOpen}
        isCollapsed={isSidebarCollapsed}
        onClose={handleCloseSidebar}
        onToggle={handleToggleSidebar}
      />

      {isSidebarOpen && (
        <button
          className="sidebar-overlay"
          type="button"
          onClick={handleCloseSidebar}
          aria-label="Close navigation menu"
        />
      )}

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
  );
}

export default DashboardLayout;