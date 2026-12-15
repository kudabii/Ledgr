import { useState, useCallback, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useAccounts } from "../context/AccountsContext";
import RecentTransactions from "./RecentTransactions";
import BalanceCard from "./BalanceCard";
import QuickTransfer from "./QuickTransfer";
import BusinessOperations from "./BusinessOperations";
import TransactionOverview from "./TransactionOverview";
import MonthlySummary from "./MonthlySummary";
import { ShieldAlert } from "lucide-react";
import DashboardHeader from "./DashboardHeader";
import "./CustomerDashboard.css";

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

  const [selectedBeneficiary, setSelectedBeneficiary] =
    useState(null);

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
  const isSuspended = account.status === "suspended";
  const isRestricted = account.status !== "active";
  const isBusiness = account.type === "business";

  const firstName = account.name.trim().split(/\s+/)[0];

  // ACCOUNT RESTRICTION DETAILS

  const restrictionReason =
    account.restriction?.reason?.trim() ||
    "Please contact customer support for more information about this restriction.";

  const restrictionResolution =
    account.restriction?.resolution?.trim() ||
    "Contact customer support or visit your nearest branch for assistance with restoring your account.";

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
        {/* ACCOUNT RESTRICTION WARNING */}

        {isRestricted && (
          <div
            className="account-restriction-warning"
            role="alert"
          >
            <ShieldAlert
              className="restriction-icon"
              size={24}
              aria-hidden="true"
            />

            <div className="restriction-details">
              <h3 className="restriction-title">
                {isFrozen
                  ? "Account Frozen"
                  : isSuspended
                    ? "Account Suspended"
                    : "Account Restricted"}
              </h3>

              <p className="restriction-description">
                {isFrozen
                  ? "Your account is frozen. Banking operations are currently unavailable."
                  : isSuspended
                    ? "Your account has been suspended. Access to banking services is currently restricted."
                    : "Your account is restricted. Banking operations are currently unavailable."}
              </p>

              <div className="restriction-information">
                <div className="restriction-information-item">
                  <h4 className="restriction-information-label">
                    Reason for restriction
                  </h4>

                  <p className="restriction-information-text">
                    {restrictionReason}
                  </p>
                </div>

                <div className="restriction-information-item">
                  <h4 className="restriction-information-label">
                    How to resolve this
                  </h4>

                  <p className="restriction-information-text">
                    {restrictionResolution}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BALANCE AND TRANSACTION OVERVIEW */}

        <section className="dashboard-overview">
          <div className="dashboard-balance-section">
            <BalanceCard
              account={account}
              selectedBeneficiary={selectedBeneficiary}
              onBeneficiaryHandled={handleBeneficiaryHandled}
            />
          </div>

          <div className="dashboard-chart-section">
            <TransactionOverview
              transactions={account.transactions}
            />
          </div>
        </section>

        {/* QUICK TRANSFER AND MONTHLY SUMMARY */}

        <section className="dashboard-secondary-section">
          <div className="dashboard-transfer-section">
            <QuickTransfer
              account={account}
              onSelectBeneficiary={handleSelectBeneficiary}
            />
          </div>

          <div className="dashboard-summary-section">
            <MonthlySummary
              transactions={account.transactions}
            />
          </div>
        </section>

        {/* BUSINESS OPERATIONS */}

        {isBusiness && <BusinessOperations account={account} />}

        {/* RECENT TRANSACTIONS */}

        <section className="dashboard-activity-section">
          <RecentTransactions
            transactions={account.transactions}
          />
        </section>
      </div>
    </main>
  );
}

export default CustomerDashboard;