import { useState, useCallback, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useAccounts } from "../context/AccountsContext";
import RecentTransactions from "./RecentTransactions";
import BalanceCard from "./BalanceCard";
import QuickTransfer from "./QuickTransfer";
import { ShieldAlert } from "lucide-react";
import DashboardHeader from "./DashboardHeader";

// GET TIME-BASED GREETING

function getGreeting() {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Lagos",
      hour: "numeric",
      hourCycle: "h23",
    }).format(new Date()),
  );

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";

  return "Good evening";
}

function CustomerDashboard() {
  const { user } = useAuth();
  const { getAccount } = useAccounts();

  const [selectedBeneficiary, setSelectedBeneficiary] = useState(null);
  const [greeting, setGreeting] = useState(getGreeting);

  const account = getAccount(user.accountNumber);

  // UPDATE GREETING AUTOMATICALLY

  useEffect(() => {
    const timer = setInterval(() => {
      setGreeting(getGreeting());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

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
        title={`${greeting}, ${isBusiness ? account.name : firstName}.`}
        description={
          isBusiness
            ? "Here's an overview of your business finances."
            : "Here's what's happening with your account today."
        }
      />

      <div className="customer-dashboard-content">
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