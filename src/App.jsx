import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login";
import AdminDashboard from "./components/AdminDashboard";
import CustomerDashboard from "./components/CustomerDashboard";
import TransactionPage from "./components/TransactionPage";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";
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
      </Route>

      {/* FALLBACK ROUTE */}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;