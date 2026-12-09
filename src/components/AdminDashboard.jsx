import { useState } from "react";
import {
  LogOut,
  Users,
  Wallet,
  ShieldCheck,
  ArrowLeftRight,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useAccounts } from "../context/AccountsContext";
import { formatCurrency } from "../utils/transactionUtils";
import { getDailyTransactionMetrics } from "../utils/adminUtils";
import Toast from "./Toast";

function AdminDashboard() {
  const { user, logout } = useAuth();

  const { accounts, updateBalance, updateAccountStatus } =
    useAccounts();

  const [selectedAccount, setSelectedAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  // CALCULATE DASHBOARD STATISTICS

  const totalCustomers = accounts.length;

  const activeAccounts = accounts.filter(
    (account) => account.status === "active"
  ).length;

  const frozenAccounts = accounts.filter(
    (account) => account.status === "frozen"
  ).length;

  const suspendedAccounts = accounts.filter(
    (account) => account.status === "suspended"
  ).length;

  const individualAccounts = accounts.filter(
    (account) => account.type === "individual"
  ).length;

  const businessAccounts = accounts.filter(
    (account) => account.type === "business"
  ).length;

  // DAILY TRANSACTION METRICS

  const { transactionCount, transactionVolume } =
    getDailyTransactionMetrics(accounts);

  // SUMMARY CARDS

  const summaryCards = [
    {
      id: "customers",
      label: "Total Customers",
      value: totalCustomers,
      icon: Users,
    },
    {
      id: "active",
      label: "Active Accounts",
      value: activeAccounts,
      icon: ShieldCheck,
    },
    {
      id: "daily-transactions",
      label: "Daily Transactions",
      value: transactionCount,
      icon: ArrowLeftRight,
    },
    {
      id: "daily-volume",
      label: "Daily Transaction Volume",
      value: formatCurrency(transactionVolume),
      icon: Wallet,
    },
  ];

  // ACCOUNT DISTRIBUTION

  const accountDistribution = [
    {
      type: "individual",
      label: "Individual Accounts",
      count: individualAccounts,
    },
    {
      type: "business",
      label: "Business Accounts",
      count: businessAccounts,
    },
  ];

  // CALCULATE PERCENTAGE

  function calculatePercentage(count) {
    return totalCustomers > 0
      ? (count / totalCustomers) * 100
      : 0;
  }

  // GET SELECTED CUSTOMER

  const selectedCustomer = accounts.find(
    (account) => account.accountNumber === selectedAccount
  );

  // HANDLE CREDIT AND DEBIT

  function handleBalanceUpdate(type) {
    const result = updateBalance(
      selectedAccount,
      amount,
      type
    );

    setMessage(result.message);
    setMessageType(result.success ? "success" : "error");

    if (result.success) {
      setAmount("");
    }
  }

  // HANDLE ACCOUNT STATUS

  function handleStatusUpdate(accountNumber, newStatus) {
    const result = updateAccountStatus(
      accountNumber,
      newStatus
    );

    setMessage(result.message);
    setMessageType(result.success ? "success" : "error");
  }

  return (
    <main className="admin-dashboard">
      {/* DASHBOARD HEADER */}

      <header className="admin-dashboard-header">
        <div className="admin-welcome">
          <h1 className="dashboard-title">
            Ledgr Admin Dashboard
          </h1>

          <p className="welcome-message">
            Welcome, {user.name}. Manage customer accounts
            and banking activities.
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

      {/* DASHBOARD SUMMARY */}

      <section
        className="admin-summary"
        aria-label="Dashboard statistics"
      >
        {summaryCards.map(({ id, label, value, icon: Icon }) => (
          <article
            className={`admin-summary-card summary-card-${id}`}
            key={id}
          >
            <div className="summary-card-header">
              <p className="summary-card-label">{label}</p>

              <Icon
                className="summary-card-icon"
                size={22}
              />
            </div>

            <h2 className="summary-card-value">{value}</h2>
          </article>
        ))}
      </section>

      {/* ADMIN OPERATIONS AND OVERVIEW */}

      <section className="admin-overview">
        {/* ACCOUNT OPERATIONS */}

        <section className="admin-balance-management">
          <div className="admin-section-header">
            <h2 className="section-title">
              Account Operations
            </h2>

            <p className="section-description">
              Credit or debit a customer account.
            </p>
          </div>

          <div className="admin-balance-form">
            <div className="form-group">
              <label
                className="form-label"
                htmlFor="selectedAccount"
              >
                Customer Account
              </label>

              <select
                className="form-select"
                id="selectedAccount"
                value={selectedAccount}
                onChange={(event) =>
                  setSelectedAccount(event.target.value)
                }
              >
                <option value="">Select account</option>

                {accounts.map((account) => (
                  <option
                    key={account.accountNumber}
                    value={account.accountNumber}
                  >
                    {account.name} ({account.accountNumber})
                  </option>
                ))}
              </select>
            </div>

            {selectedCustomer && (
              <div className="selected-customer-details">
                <span className="selected-customer-label">
                  Current Balance
                </span>

                <strong className="selected-customer-balance">
                  {formatCurrency(selectedCustomer.balance)}
                </strong>
              </div>
            )}

            <div className="form-group">
              <label
                className="form-label"
                htmlFor="adminAmount"
              >
                Amount (₦)
              </label>

              <input
                className="form-input"
                id="adminAmount"
                type="number"
                placeholder="Enter amount"
                value={amount}
                min="0.01"
                step="0.01"
                onChange={(event) =>
                  setAmount(event.target.value)
                }
              />
            </div>

            <div className="form-actions admin-balance-actions">
              <button
                className="btn btn-credit"
                type="button"
                disabled={
                  !selectedAccount ||
                  !Number.isFinite(Number(amount)) ||
                  Number(amount) <= 0
                }
                onClick={() => handleBalanceUpdate("credit")}
              >
                <ArrowDownLeft
                  className="admin-action-icon"
                  size={18}
                />
                Credit
              </button>

              <button
                className="btn btn-debit"
                type="button"
                disabled={
                  !selectedAccount ||
                  !Number.isFinite(Number(amount)) ||
                  Number(amount) <= 0
                }
                onClick={() => handleBalanceUpdate("debit")}
              >
                <ArrowUpRight
                  className="admin-action-icon"
                  size={18}
                />
                Debit
              </button>
            </div>
          </div>
        </section>

        {/* ACCOUNT DISTRIBUTION */}

        <section className="admin-account-overview">
          <div className="admin-section-header">
            <h2 className="section-title">
              Account Overview
            </h2>

            <p className="section-description">
              Customer account distribution.
            </p>
          </div>

          <div className="account-distribution">
            {accountDistribution.map((item) => (
              <div
                className="distribution-item"
                key={item.type}
              >
                <div className="distribution-header">
                  <span className="distribution-label">
                    {item.label}
                  </span>

                  <strong className="distribution-count">
                    {item.count}
                  </strong>
                </div>

                <div
                  className="distribution-track"
                  role="progressbar"
                  aria-label={item.label}
                  aria-valuenow={calculatePercentage(item.count)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className={`distribution-fill distribution-${item.type}`}
                    style={{
                      width: `${calculatePercentage(item.count)}%`,
                    }}
                  />
                </div>

                <span className="distribution-percentage">
                  {calculatePercentage(item.count).toFixed(1)}%
                  of all accounts
                </span>
              </div>
            ))}
          </div>

          <div className="account-status-overview">
            <div className="status-overview-row">
              <span className="status-overview-label">
                Active Accounts
              </span>

              <strong className="status-overview-value status-active">
                {activeAccounts}
              </strong>
            </div>

            <div className="status-overview-row">
              <span className="status-overview-label">
                Frozen Accounts
              </span>

              <strong className="status-overview-value status-frozen">
                {frozenAccounts}
              </strong>
            </div>

            <div className="status-overview-row">
              <span className="status-overview-label">
                Suspended Accounts
              </span>

              <strong className="status-overview-value status-suspended">
                {suspendedAccounts}
              </strong>
            </div>
          </div>
        </section>
      </section>

      {/* TOAST NOTIFICATION */}

      {message && (
        <Toast
          message={message}
          type={messageType}
          onClose={() => setMessage("")}
        />
      )}

      {/* CUSTOMER ACCOUNTS */}

      <section className="admin-customer-management">
        <header className="admin-customer-header">
          <div className="admin-customer-heading">
            <h2 className="section-title">
              Customer Accounts
            </h2>

            <p className="section-description">
              View and manage registered customer accounts.
            </p>
          </div>

          <span className="customer-count">
            {totalCustomers} accounts
          </span>
        </header>

        <div className="table-wrapper">
          <table className="customer-table">
            <thead className="customer-table-header">
              <tr className="table-row">
                <th className="table-heading">
                  Account Number
                </th>

                <th className="table-heading">Name</th>
                <th className="table-heading">Type</th>
                <th className="table-heading">Balance</th>
                <th className="table-heading">Status</th>
                <th className="table-heading">Actions</th>
              </tr>
            </thead>

            <tbody className="customer-table-body">
              {accounts.map((account) => (
                <tr
                  className="table-row customer-row"
                  key={account.accountNumber}
                >
                  <td className="table-cell customer-account-number">
                    {account.accountNumber}
                  </td>

                  <td className="table-cell customer-name">
                    {account.name}
                  </td>

                  <td className="table-cell account-type">
                    {account.type}
                  </td>

                  <td className="table-cell account-balance">
                    {formatCurrency(account.balance)}
                  </td>

                  <td className="table-cell">
                    <span
                      className={`account-status status-${account.status}`}
                    >
                      {account.status}
                    </span>
                  </td>

                  <td className="table-cell">
                    <div className="account-status-actions">
                      {account.status === "active" && (
                        <>
                          <button
                            className="btn btn-freeze"
                            type="button"
                            onClick={() =>
                              handleStatusUpdate(
                                account.accountNumber,
                                "frozen"
                              )
                            }
                          >
                            Freeze
                          </button>

                          <button
                            className="btn btn-suspend"
                            type="button"
                            onClick={() =>
                              handleStatusUpdate(
                                account.accountNumber,
                                "suspended"
                              )
                            }
                          >
                            Suspend
                          </button>
                        </>
                      )}

                      {account.status === "frozen" && (
                        <button
                          className="btn btn-unfreeze"
                          type="button"
                          onClick={() =>
                            handleStatusUpdate(
                              account.accountNumber,
                              "active"
                            )
                          }
                        >
                          Unfreeze
                        </button>
                      )}

                      {account.status === "suspended" && (
                        <button
                          className="btn btn-reactivate"
                          type="button"
                          onClick={() =>
                            handleStatusUpdate(
                              account.accountNumber,
                              "active"
                            )
                          }
                        >
                          Reactivate
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {accounts.length === 0 && (
                <tr className="table-row">
                  <td
                    className="table-cell customer-empty-state"
                    colSpan={6}
                  >
                    No customer accounts found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default AdminDashboard;