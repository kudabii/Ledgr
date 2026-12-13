import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRight,
  ReceiptText,
} from "lucide-react";

import TransactionReceiptModal from "./TransactionReceiptModal";

import {
  transactionLabels,
  formatCurrency,
  formatDate,
  sortTransactions,
} from "../utils/transactionUtils";

function RecentTransactions({ transactions = [] }) {
  const [selectedTransaction, setSelectedTransaction] =
    useState(null);

  // GET THE FIVE MOST RECENT TRANSACTIONS

  const recentTransactions = sortTransactions(transactions).slice(0, 5);

  // OPEN TRANSACTION RECEIPT

  function handleViewReceipt(transaction) {
    setSelectedTransaction(transaction);
  }

  // CLOSE TRANSACTION RECEIPT

  function handleCloseReceipt() {
    setSelectedTransaction(null);
  }

  return (
    <section className="recent-transactions">
      <header className="recent-transactions-header">
        <h2 className="section-title">Recent activity</h2>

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
          <ReceiptText className="empty-state-icon" size={28} />

          <h3 className="empty-state-title">
            No transactions yet
          </h3>

          <p className="empty-state-description">
            Your recent transactions will appear here.
          </p>
        </div>
      ) : (
        <ul className="recent-transaction-list">
          {recentTransactions.map((transaction) => {
            const isCredit = transaction.type === "credit";

            const transactionName = transaction.recipient
              ? `Transfer to ${transaction.recipient}`
              : transaction.sender
                ? `Transfer from ${transaction.sender}`
                : transactionLabels[transaction.transactionType] ||
                  transaction.type;

            return (
              <li
                className="recent-transaction-item"
                key={transaction.id}
              >
                <button
                  className="recent-transaction-button"
                  type="button"
                  onClick={() => handleViewReceipt(transaction)}
                  aria-label={`View receipt for ${transactionName}, ${formatCurrency(transaction.amount)}, ${formatDate(transaction.date)}`}
                  aria-haspopup="dialog"
                >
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
                        {transactionName}
                      </span>

                      <span className="transaction-date">
                        {formatDate(transaction.date)}
                      </span>
                    </div>
                  </div>

                  <div className="recent-transaction-value">
                    <span
                      className={`transaction-amount amount-${transaction.type}`}
                    >
                      {isCredit ? "+" : "-"}
                      {formatCurrency(transaction.amount)}
                    </span>

                    <span className="recent-transaction-status">
                      Successful
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {selectedTransaction && (
        <TransactionReceiptModal
          transaction={selectedTransaction}
          onClose={handleCloseReceipt}
        />
      )}
    </section>
  );
}

export default RecentTransactions;