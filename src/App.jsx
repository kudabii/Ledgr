import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./components/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";
import ScrollToTop from "./components/ScrollToTop";
import Loader from "./components/Loader";

import { useAuth } from "./context/AuthContext";

// LAZY-LOADED ADMIN PAGES

const AdminDashboard = lazy(
  () => import("./components/AdminDashboard"),
);

const AdminCustomers = lazy(
  () => import("./components/AdminCustomers"),
);

const AdminCustomerDetails = lazy(
  () => import("./components/AdminCustomerDetails"),
);

const AdminTransactions = lazy(
  () => import("./components/AdminTransactions"),
);

const AdminAnalytics = lazy(
  () => import("./components/AdminAnalytics"),
);

const AdminApprovals = lazy(
  () => import("./components/AdminApprovals"),
);

const AdminAuditLogs = lazy(
  () => import("./components/AdminAuditLogs"),
);

// LAZY-LOADED CUSTOMER PAGES

const CustomerDashboard = lazy(
  () => import("./components/CustomerDashboard"),
);

const TransactionPage = lazy(
  () => import("./components/TransactionPage"),
);

const StatementsPage = lazy(
  () => import("./components/StatementsPage"),
);

const TransactionPinPage = lazy(
  () => import("./components/TransactionPinPage"),
);

// LAZY-LOADED SHARED PAGES

const NotificationsPage = lazy(
  () => import("./components/NotificationsPage"),
);

const ProfilePage = lazy(
  () => import("./components/ProfilePage"),
);

const SettingsPage = lazy(
  () => import("./components/SettingsPage"),
);

const ChangePasswordPage = lazy(
  () => import("./components/ChangePasswordPage"),
);

// LAZY-LOADED BUSINESS PAGES

const InvoicesPage = lazy(
  () => import("./components/InvoicesPage"),
);

const BulkPaymentsPage = lazy(
  () => import("./components/BulkPaymentsPage"),
);

const CashFlowPage = lazy(
  () => import("./components/CashFlowPage"),
);

function App() {
  const { user } = useAuth();

  return (
    <>
      <ScrollToTop />

      <Suspense
        fallback={
          <Loader
            size={28}
            text="Loading..."
            fullPage
          />
        }
      >
        <Routes>
          <Route
            path="/"
            element={
              user ? (
                <Navigate
                  to={
                    user.role === "admin"
                      ? "/admin/dashboard"
                      : "/dashboard"
                  }
                  replace
                />
              ) : (
                <Login />
              )
            }
          />

          {/* ADMIN ROUTES */}

          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute
                allowedRoles={["admin"]}
                redirectTo="/"
              >
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />

            <Route
              path="customers"
              element={<AdminCustomers />}
            />

            <Route
              path="customers/:accountNumber"
              element={<AdminCustomerDetails />}
            />

            <Route
              path="transactions"
              element={<AdminTransactions />}
            />

            <Route
              path="analytics"
              element={<AdminAnalytics />}
            />

            {/* CHECKER-ONLY APPROVALS ROUTE */}

            <Route
              path="approvals"
              element={
                user?.adminRole === "checker" ? (
                  <AdminApprovals />
                ) : (
                  <Navigate
                    to="/admin/dashboard"
                    replace
                  />
                )
              }
            />

            {/* SHARED ADMIN AUDIT LOGS ROUTE */}

            <Route
              path="audit-logs"
              element={
                ["maker", "checker"].includes(
                  user?.adminRole,
                ) ? (
                  <AdminAuditLogs />
                ) : (
                  <Navigate
                    to="/admin/dashboard"
                    replace
                  />
                )
              }
            />

            <Route
              path="notifications"
              element={<NotificationsPage />}
            />

            <Route
              path="profile"
              element={<ProfilePage />}
            />

            <Route
              path="settings"
              element={<SettingsPage />}
            />

            <Route
              path="change-password"
              element={<ChangePasswordPage />}
            />
          </Route>

          {/* CUSTOMER ROUTES */}

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute
                allowedRoles={["individual", "business"]}
                redirectTo="/"
              >
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<CustomerDashboard />} />

            <Route
              path="transactions"
              element={<TransactionPage />}
            />

            <Route
              path="statements"
              element={<StatementsPage />}
            />

            <Route
              path="notifications"
              element={<NotificationsPage />}
            />

            <Route
              path="profile"
              element={<ProfilePage />}
            />

            <Route
              path="settings"
              element={<SettingsPage />}
            />

            <Route
              path="change-password"
              element={<ChangePasswordPage />}
            />

            <Route
              path="transaction-pin"
              element={<TransactionPinPage />}
            />

            {/* BUSINESS-ONLY ROUTES */}

            <Route
              path="invoices"
              element={
                <ProtectedRoute
                  allowedRoles={["business"]}
                  redirectTo="/dashboard"
                >
                  <InvoicesPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="bulk-payments"
              element={
                <ProtectedRoute
                  allowedRoles={["business"]}
                  redirectTo="/dashboard"
                >
                  <BulkPaymentsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="cash-flow"
              element={
                <ProtectedRoute
                  allowedRoles={["business"]}
                  redirectTo="/dashboard"
                >
                  <CashFlowPage />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* FALLBACK ROUTE */}

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </Suspense>
    </>
  );
}

export default App;