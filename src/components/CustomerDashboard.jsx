import { useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { useAccounts } from "../context/AccountsContext";
import RecentTransactions from "./RecentTransactions";
import BalanceCard from "./BalanceCard";
import QuickTransfer from "./QuickTransfer";
import { ShieldAlert } from "lucide-react";
import DashboardHeader from "./DashboardHeader";

function CustomerDashboard() {
  const { user } = useAuth();
  const { getAccount } = useAccounts();

  const [selectedBeneficiary, setSelectedBeneficiary] = useState(null);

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

  const firstName = account.name.trim().split(/\s+/)[0];

  return (
    <main className="customer-dashboard">
      <DashboardHeader
        title={isBusiness ? "Business account" : "Personal account"}
      />

      <div className="customer-dashboard-content">
        <section className="customer-greeting">
          <h2 className="customer-greeting-title">
            Hello, {isBusiness ? account.name : firstName}.
          </h2>
        </section>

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
          <div className="dashboard-balance-section">
            <BalanceCard
              account={account}
              selectedBeneficiary={selectedBeneficiary}
              onBeneficiaryHandled={handleBeneficiaryHandled}
            />
          </div>

          <div className="dashboard-transfer-section">
            <QuickTransfer
              account={account}
              onSelectBeneficiary={handleSelectBeneficiary}
            />
          </div>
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

        <section className="dashboard-activity-section">
          <RecentTransactions transactions={account.transactions} />
        </section>
      </div>
    </main>
  );
}

export default CustomerDashboard;