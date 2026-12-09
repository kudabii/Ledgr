import { useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { useAccounts } from "../context/AccountsContext";
import RecentTransactions from "./RecentTransactions";
import BalanceCard from "./BalanceCard";
import QuickTransfer from "./QuickTransfer";
import { LogOut, ShieldAlert } from "lucide-react";

function CustomerDashboard() {
  const { user, logout } = useAuth();
  const { getAccount } = useAccounts();

  const [selectedBeneficiary, setSelectedBeneficiary] =
    useState(null);

  const account = getAccount(user.accountNumber);

  // HANDLE BENEFICIARY SELECTION

  function handleSelectBeneficiary(beneficiary) {
    setSelectedBeneficiary(beneficiary);
  }

  // CLEAR BENEFICIARY SELECTION

  const handleBeneficiaryHandled = useCallback(() => {
    setSelectedBeneficiary(null);
  }, []);

  if (!account) {
    return <p className="feedback-error">Account not found</p>;
  }

  const isFrozen = account.status === "frozen";
  const isRestricted = account.status !== "active";
  const isBusiness = account.type === "business";

  return (
    <main className="customer-dashboard">
      <header className="customer-dashboard-header">
        <div className="dashboard-welcome">
          <h1 className="dashboard-title">
            Welcome, {account.name}
          </h1>

          <p className="dashboard-description">
            Manage your account and banking activities.
          </p>
        </div>

        <button
          className="btn btn-logout"
          type="button"
          onClick={logout}
        >
          <LogOut className="logout-icon" size={18} />
          Logout
        </button>
      </header>

      {isRestricted && (
        <div className="account-restriction-warning" role="alert">
          <ShieldAlert className="restriction-icon" size={24} />

          <div className="restriction-details">
            <h3 className="restriction-title">
              {isFrozen ? "Account Frozen" : "Account Restricted"}
            </h3>

            <p className="restriction-description">
              {isFrozen
                ? "Your account is frozen. Banking operations are currently unavailable."
                : "Your account is restricted. Please contact support for assistance."}
            </p>
          </div>
        </div>
      )}

      <section className="dashboard-overview">
        <BalanceCard
          account={account}
          selectedBeneficiary={selectedBeneficiary}
          onBeneficiaryHandled={handleBeneficiaryHandled}
        />

        <QuickTransfer
          account={account}
          onSelectBeneficiary={handleSelectBeneficiary}
        />
      </section>

      {isBusiness && (
        <section className="business-operations">
          <h2 className="section-title">Business Operations</h2>

          <div className="business-actions">
            <button
              className="btn business-action"
              type="button"
              disabled={isRestricted}
            >
              Bulk Payments
            </button>

            <button
              className="btn business-action"
              type="button"
              disabled={isRestricted}
            >
              Invoices
            </button>

            <button
              className="btn business-action"
              type="button"
              disabled={isRestricted}
            >
              Cash Flow Analytics
            </button>
          </div>
        </section>
      )}

      <RecentTransactions transactions={account.transactions} />
    </main>
  );
}

export default CustomerDashboard;