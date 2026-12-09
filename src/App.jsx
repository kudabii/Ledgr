import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login";
import AdminDashboard from "./components/AdminDashboard";
import CustomerDashboard from "./components/CustomerDashboard";
import TransactionPage from "./components/TransactionPage";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";

function App() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* LOGIN ROUTE */}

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

      {/* ADMIN DASHBOARD */}

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute
            allowedRoles={["admin"]}
            redirectTo="/"
          >
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* CUSTOMER DASHBOARD */}

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute
            allowedRoles={["individual", "business"]}
            redirectTo="/"
          >
            <CustomerDashboard />
          </ProtectedRoute>
        }
      />

      {/* TRANSACTION HISTORY PAGE */}

      <Route
        path="/dashboard/transactions"
        element={
          <ProtectedRoute
            allowedRoles={["individual", "business"]}
            redirectTo="/"
          >
            <TransactionPage />
          </ProtectedRoute>
        }
      />

      {/* FALLBACK ROUTE */}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;