import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useAccounts } from "../context/AccountsContext";
import Toast from "./Toast";

function AdminDashboard() {
  const { user, logout } = useAuth();

  const { accounts, updateBalance, updateAccountStatus } = useAccounts();

  const [selectedAccount, setSelectedAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  // HANDLE CREDIT AND DEBIT

  function handleBalanceUpdate(type) {
    const result = updateBalance(selectedAccount, amount, type);

    setMessage(result.message);
    setMessageType(result.success ? "success" : "error");

    if (result.success) {
      setAmount("");
    }
  }

  // HANDLE ACCOUNT STATUS

  function handleStatusUpdate(accountNumber, newStatus) {
    const result = updateAccountStatus(accountNumber, newStatus);

    setMessage(result.message);
    setMessageType(result.success ? "success" : "error");
  }

  return (
    <div className="admin-dashboard">
      <header className="admin-dashboard-header">
        <div className="admin-welcome">
          <h1 className="dashboard-title">Ledgr Admin Dashboard</h1>

          <p className="welcome-message">Welcome, {user.name}</p>
        </div>

        <button className="btn btn-logout" onClick={logout}>
          Log out
        </button>
      </header>

      <section className="admin-balance-management">
        <h2 className="section-title">Credit or debit an account</h2>

        <div className="admin-balance-form">
          <div className="form-group">
            <label className="form-label" htmlFor="selectedAccount">
              Customer Account
            </label>

            <select
              className="form-select"
              id="selectedAccount"
              value={selectedAccount}
              onChange={(event) => setSelectedAccount(event.target.value)}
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

          <div className="form-group">
            <label className="form-label" htmlFor="adminAmount">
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
              onChange={(event) => setAmount(event.target.value)}
            />
          </div>

          <div className="form-actions">
            <button
              className="btn btn-credit"
              onClick={() => handleBalanceUpdate("credit")}
            >
              Credit
            </button>

            <button
              className="btn btn-debit"
              onClick={() => handleBalanceUpdate("debit")}
            >
              Debit
            </button>
          </div>
        </div>
      </section>

      {message && (
        <Toast
          message={message}
          type={messageType}
          onClose={() => setMessage("")}
        />
      )}

      <section className="admin-customer-management">
        <h2 className="section-title">Customer Accounts</h2>

        <div className="table-wrapper">
          <table className="customer-table">
            <thead className="customer-table-header">
              <tr className="table-row">
                <th className="table-heading">Account number</th>
                <th className="table-heading">Name</th>
                <th className="table-heading">Type</th>
                <th className="table-heading">Balance</th>
                <th className="table-heading">Status</th>
                <th className="table-heading">Actions</th>
              </tr>
            </thead>

            <tbody className="customer-table-body">
              {accounts.map((account) => (
                <tr className="table-row" key={account.accountNumber}>
                  <td className="table-cell">{account.accountNumber}</td>

                  <td className="table-cell">{account.name}</td>

                  <td className="table-cell account-type">{account.type}</td>

                  <td className="table-cell account-balance">
                    ₦{account.balance.toLocaleString()}
                  </td>

                  <td className="table-cell">
                    <span className={`account-status status-${account.status}`}>
                      {account.status}
                    </span>
                  </td>

                  <td className="table-cell">
                    <div className="account-status-actions">
                      {account.status === "active" && (
                        <>
                          <button
                            className="btn btn-freeze"
                            onClick={() =>
                              handleStatusUpdate(
                                account.accountNumber,
                                "frozen",
                              )
                            }
                          >
                            Freeze
                          </button>

                          <button
                            className="btn btn-suspend"
                            onClick={() =>
                              handleStatusUpdate(
                                account.accountNumber,
                                "suspended",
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
                          onClick={() =>
                            handleStatusUpdate(account.accountNumber, "active")
                          }
                        >
                          Unfreeze
                        </button>
                      )}

                      {account.status === "suspended" && (
                        <button
                          className="btn btn-reactivate"
                          onClick={() =>
                            handleStatusUpdate(account.accountNumber, "active")
                          }
                        >
                          Reactivate
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
