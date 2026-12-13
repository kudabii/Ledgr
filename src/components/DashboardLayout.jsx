import { useState, useEffect } from "react";
import { Outlet, useLocation, matchPath } from "react-router-dom";
import { Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Sidebar from "./Sidebar";
import Logo from "./Logo";
import Loader from "./Loader";
import DashboardHeader from "./DashboardHeader";
import TableSkeleton from "./TableSkeleton";
import AdminDashboardSkeleton from "./AdminDashboardSkeleton";
import CustomerDashboardSkeleton from "./CustomerDashboardSkeleton";
import AdminCustomerDetailsSkeleton from "./AdminCustomerDetailsSkeleton";
import NotificationsPageSkeleton from "./NotificationsPageSkeleton";
import ProfilePageSkeleton from "./ProfilePageSkeleton";
import SettingsPageSkeleton from "./SettingsPageSkeleton";
import ChangePasswordPageSkeleton from "./ChangePasswordPageSkeleton";

const SIDEBAR_KEY = "ledgr-sidebar-collapsed";

// PAGE LOADING

function DashboardPageContent({ pathname, role }) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 600);

    return () => clearTimeout(timer);
  }, []);

  const isAdminOverview = pathname === "/admin/dashboard";

  const isCustomerOverview = pathname === "/dashboard";

  const isAdminCustomers =
    pathname === "/admin/dashboard/customers";

  const isAdminCustomerDetails = matchPath(
    "/admin/dashboard/customers/:accountNumber",
    pathname
  );

  const isAdminTransactions =
    pathname === "/admin/dashboard/transactions";

  const isCustomerTransactions =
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

  if (isLoading) {
    if (isAdminOverview) {
      return <AdminDashboardSkeleton />;
    }

    if (isCustomerOverview) {
      return (
        <CustomerDashboardSkeleton
          isBusiness={role === "business"}
        />
      );
    }

    if (isAdminCustomers) {
      return (
        <main className="admin-customers-page table-loading-page">
          <DashboardHeader
            title="Customers"
            description="View and manage Ledgr customer accounts."
          />

          <TableSkeleton columns={6} rows={10} />
        </main>
      );
    }

    if (isAdminCustomerDetails) {
      return <AdminCustomerDetailsSkeleton />;
    }

    if (isAdminTransactions) {
      return (
        <main className="admin-transactions-page table-loading-page">
          <DashboardHeader
            title="Transactions"
            description="Monitor and manage banking transactions."
          />

          <TableSkeleton columns={8} rows={10} />
        </main>
      );
    }

    if (isCustomerTransactions) {
      return (
        <main className="customer-dashboard table-loading-page">
          <DashboardHeader
            title="Transactions"
            description="View your transaction history."
          />

          <TableSkeleton columns={6} rows={8} />
        </main>
      );
    }

    if (isNotificationsPage) {
      return <NotificationsPageSkeleton />;
    }

    if (isProfilePage) {
      return (
        <ProfilePageSkeleton isAdmin={role === "admin"} />
      );
    }

    if (isSettingsPage) {
      return <SettingsPageSkeleton />;
    }

    if (isChangePasswordPage) {
      return <ChangePasswordPageSkeleton />;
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

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(
    () => localStorage.getItem(SIDEBAR_KEY) === "true"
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
            <Menu
              className="sidebar-menu-icon"
              size={24}
              aria-hidden="true"
            />
          </button>
        </header>

        {/* PAGE CONTENT */}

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