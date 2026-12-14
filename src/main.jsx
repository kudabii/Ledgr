import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import "./components.css";
import "./theme.css";
import App from "./App.jsx";

import { AuthProvider } from "./context/AuthContext.jsx";
import { AccountsProvider } from "./context/AccountsContext.jsx";
import { NotificationsProvider } from "./context/NotificationsContext.jsx";
import { InvoicesProvider } from "./context/InvoicesContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <NotificationsProvider>
        <AccountsProvider>
          <AuthProvider>
            <InvoicesProvider>
              <App />
            </InvoicesProvider>
          </AuthProvider>
        </AccountsProvider>
      </NotificationsProvider>
    </BrowserRouter>
  </StrictMode>
);