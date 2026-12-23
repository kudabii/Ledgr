import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import "./index.css";
import "./components.css";
import "./theme.css";
import "./components/AccountRestriction.css";
import "./components/AdminCustomerDetails.css";
import "./components/FilterControls.css";
import App from "./App.jsx";

import { AuthProvider } from "./context/AuthContext.jsx";
import { AccountsProvider } from "./context/AccountsContext.jsx";
import { NotificationsProvider } from "./context/NotificationsContext.jsx";
import { InvoicesProvider } from "./context/InvoicesContext.jsx";
import { ApprovalsProvider } from "./context/ApprovalsContext.jsx";
import { AuditProvider } from "./context/AuditContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuditProvider>
        <NotificationsProvider>
          <AccountsProvider>
            <AuthProvider>
              <ApprovalsProvider>
                <InvoicesProvider>
                  <App />
                </InvoicesProvider>
              </ApprovalsProvider>
            </AuthProvider>
          </AccountsProvider>
        </NotificationsProvider>
      </AuditProvider>
    </BrowserRouter>
  </StrictMode>
);