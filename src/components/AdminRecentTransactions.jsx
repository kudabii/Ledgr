import { ArrowLeftRight, ReceiptText } from "lucide-react";
import { Link } from "react-router-dom";
import { useAccounts } from "../context/AccountsContext";
import { getUniqueTransactions } from "../utils/adminUtils";
import {
  formatCurrency,
  formatDate,
  sortTransactions,
  transactionLabels,
} from "../utils/transactionUtils";

function AdminRecentTransactions() {
  const { accounts } = useAccounts();

  // GET RECENT TRANSACTIONS

  const transactions = sortTransactions(
    getUniqueTransactions(accounts)
  ).slice(0, 5);

  return (
    <section className="admin-recent-transactions">
      <div className="admin-recent-header">
        <div className="admin-recent-heading">
          <h2 className="section-title">Recent Banking Activity</h2>

          <p className="section-description">
            Latest transactions across all customer accounts.
          </p>
        </div>

        <Link
          to="/admin/dashboard/transactions"
          className="admin-view-transactions"
        >
          View all
        </Link>
      </div>

      {transactions.length === 0 ? (
        <div className="admin-transactions-empty">
          <ReceiptText
            size={28}
            className="admin-empty-icon"
          />

          <h3 className="admin-empty-title">
            No transactions yet
          </h3>

          <p className="admin-empty-description">
            Recent banking activities will appear here.
          </p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="admin-transaction-table">
            <thead className="table-header">
              <tr className="table-row">
                <th className="table-heading">Transaction</th>
                <th className="table-heading">Customer</th>
                <th className="table-heading">Date</th>
                <th className="table-heading">Amount</th>
                <th className="table-heading">Status</th>
              </tr>
            </thead>

            <tbody className="table-body">
              {transactions.map((transaction) => {
                const customer =
                  accounts.find((account) =>
                    account.transactions.some(
                      (record) =>
                        record.id === transaction.id &&
                        record.type === "debit"
                    )
                  ) ||
                  accounts.find((account) =>
                    account.transactions.some(
                      (record) => record.id === transaction.id
                    )
                  );

                return (
                  <tr
                    key={transaction.id}
                    className="table-row admin-transaction-row"
                  >
                    <td className="table-cell">
                      <div className="admin-transaction-description">
                        <span className="admin-transaction-icon">
                          <ArrowLeftRight size={16} />
                        </span>

                        <span className="admin-transaction-type">
                          {transactionLabels[
                            transaction.transactionType
                          ] || transaction.transactionType}
                        </span>
                      </div>
                    </td>

                    <td className="table-cell admin-transaction-customer">
                      {customer?.name || "Unknown customer"}
                    </td>

                    <td className="table-cell admin-transaction-date">
                      {formatDate(transaction.date)}
                    </td>

                    <td className="table-cell admin-transaction-amount">
                      {formatCurrency(transaction.amount)}
                    </td>

                    <td className="table-cell">
                      <span className="admin-transaction-status">
                        Successful
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default AdminRecentTransactions;