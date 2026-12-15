import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./components/Login";
import AdminDashboard from "./components/AdminDashboard";
import AdminCustomers from "./components/AdminCustomers";
import AdminCustomerDetails from "./components/AdminCustomerDetails";
import AdminTransactions from "./components/AdminTransactions";
import AdminAnalytics from "./components/AdminAnalytics";
import AdminApprovals from "./components/AdminApprovals";
import CustomerDashboard from "./components/CustomerDashboard";
import TransactionPage from "./components/TransactionPage";
import StatementsPage from "./components/StatementsPage";
import NotificationsPage from "./components/NotificationsPage";
import ProfilePage from "./components/ProfilePage";
import SettingsPage from "./components/SettingsPage";
import ChangePasswordPage from "./components/ChangePasswordPage";
import TransactionPinPage from "./components/TransactionPinPage";
import InvoicesPage from "./components/InvoicesPage";
import BulkPaymentsPage from "./components/BulkPaymentsPage";
import CashFlowPage from "./components/CashFlowPage";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";
import ScrollToTop from "./components/ScrollToTop";
import { useAuth } from "./context/AuthContext";

function App() {
  const { user } = useAuth();

  return (
    <>
      <ScrollToTop />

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
    </>
  );
}

export default App;