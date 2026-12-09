import { Link } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRight,
  ReceiptText,
} from "lucide-react";

import {
  transactionLabels,
  formatCurrency,
  formatDate,
  sortTransactions,
} from "../utils/transactionUtils";

function RecentTransactions({ transactions = [] }) {
  // GET THE FIVE MOST RECENT TRANSACTIONS

  const recentTransactions = sortTransactions(transactions).slice(0, 5);

  return (
    <section className="recent-transactions">
      <header className="recent-transactions-header">
        <div className="recent-transactions-heading">
          <h2 className="section-title">Recent Transactions</h2>

          <p className="section-description">
            Your latest account activity.
          </p>
        </div>

        <Link
          className="view-transactions-link"
          to="/dashboard/transactions"
        >
          View all
          <ArrowRight className="view-transactions-icon" size={16} />
        </Link>
      </header>

      {recentTransactions.length === 0 ? (
        <div className="transaction-empty-state">
          <ReceiptText className="empty-state-icon" size={36} />

          <h3 className="empty-state-title">
            No transactions yet
          </h3>

          <p className="empty-state-description">
            Your recent transactions will appear here.
          </p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="transaction-table recent-transactions-table">
            <thead className="transaction-table-header">
              <tr className="table-row">
                <th className="table-heading">Description</th>
                <th className="table-heading">Date</th>
                <th className="table-heading">Amount</th>
                <th className="table-heading">Status</th>
              </tr>
            </thead>

            <tbody className="transaction-table-body">
              {recentTransactions.map((transaction) => {
                const isCredit = transaction.type === "credit";

                return (
                  <tr
                    className="table-row transaction-row"
                    key={transaction.id}
                  >
                    <td className="table-cell">
                      <div className="recent-transaction-info">
                        <div
                          className={`transaction-direction-icon direction-${transaction.type}`}
                        >
                          {isCredit ? (
                            <ArrowDownLeft
                              className="direction-icon"
                              size={20}
                            />
                          ) : (
                            <ArrowUpRight
                              className="direction-icon"
                              size={20}
                            />
                          )}
                        </div>

                        <div className="transaction-description">
                          <span className="transaction-name">
                            {transactionLabels[
                              transaction.transactionType
                            ] || transaction.type}
                          </span>

                          {transaction.recipient && (
                            <span className="transaction-recipient">
                              To: {transaction.recipient}
                            </span>
                          )}

                          {transaction.sender && (
                            <span className="transaction-sender">
                              From: {transaction.sender}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="table-cell transaction-date">
                      {formatDate(transaction.date)}
                    </td>

                    <td className="table-cell">
                      <span
                        className={`transaction-amount amount-${transaction.type}`}
                      >
                        {isCredit ? "+" : "-"}
                        {formatCurrency(transaction.amount)}
                      </span>
                    </td>

                    <td className="table-cell">
                      <span className="transaction-status status-successful">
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

export default RecentTransactions;