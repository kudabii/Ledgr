import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { AccountsProvider } from "./context/AccountsContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AccountsProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </AccountsProvider>
    </BrowserRouter>
  </StrictMode>
);