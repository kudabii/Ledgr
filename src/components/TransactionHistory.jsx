import { useState } from "react";

function TransactionHistory({ transactions = [] }) {
  const [searchQuery, setSearchQuery] = useState("");

  const transactionLabels = {
    deposit: "Deposit",
    withdraw: "Withdrawal",
    "internal-transfer": "Internal Transfer",
    "external-transfer": "External Transfer",
    "admin-credit": "Admin Credit",
    "admin-debit": "Admin Debit",
  };

  // FORMAT CURRENCY

  function formatCurrency(amount) {
    return Number(amount).toLocaleString("en-NG", {
      style: "currency",
      currency: "NGN",
    });
  }

  // FORMAT TRANSACTION DATE

  function formatDate(date) {
    return new Date(date).toLocaleString("en-NG", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Africa/Lagos",
    });
  }

  // SEARCH TRANSACTIONS

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredTransactions = transactions.filter(
    (transaction) => {
      const searchableFields = [
        transactionLabels[transaction.transactionType],
        transaction.transactionType,
        transaction.type,
        transaction.recipient,
        transaction.recipientNumber,
        transaction.sender,
        transaction.senderNumber,
        transaction.amount,
        formatCurrency(transaction.amount),
        transaction.id,
      ];

      return searchableFields.some((field) =>
        String(field ?? "")
          .toLowerCase()
          .includes(normalizedQuery)
      );
    }
  );

  // SORT TRANSACTIONS FROM NEWEST TO OLDEST

  const sortedTransactions = [...filteredTransactions].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  return (
    <section className="transaction-history">
      <div className="transaction-history-header">
        <h2 className="section-title">
          Transaction History
        </h2>

        <p className="section-description">
          View and manage your previous transactions.
        </p>
      </div>

      {transactions.length > 0 && (
        <div className="transaction-history-controls">
          <div className="transaction-search">
            <input
              className="form-input transaction-search-input"
              type="search"
              placeholder="Search transactions..."
              aria-label="Search transactions"
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
            />

            {searchQuery && (
              <button
                className="btn btn-clear-search"
                type="button"
                onClick={() => setSearchQuery("")}
              >
                Clear
              </button>
            )}
          </div>

          <p className="transaction-results-count">
            Showing {sortedTransactions.length} of{" "}
            {transactions.length} transactions
          </p>
        </div>
      )}

      {transactions.length === 0 ? (
        <div className="transaction-empty-state">
          <h3 className="empty-state-title">
            No transactions yet
          </h3>

          <p className="empty-state-description">
            Your transactions will appear here once you
            start using your account.
          </p>
        </div>
      ) : sortedTransactions.length === 0 ? (
        <div className="transaction-empty-state">
          <h3 className="empty-state-title">
            No matching transactions
          </h3>

          <p className="empty-state-description">
            Try searching with a different keyword.
          </p>

          <button
            className="btn btn-secondary"
            type="button"
            onClick={() => setSearchQuery("")}
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="transaction-table">
            <thead className="transaction-table-header">
              <tr className="table-row">
                <th className="table-heading">Date</th>
                <th className="table-heading">Description</th>
                <th className="table-heading">Type</th>
                <th className="table-heading">Amount</th>
                <th className="table-heading">Fee</th>
                <th className="table-heading">Status</th>
              </tr>
            </thead>

            <tbody className="transaction-table-body">
              {sortedTransactions.map((transaction) => (
                <tr
                  className="table-row transaction-row"
                  key={transaction.id}
                >
                  <td className="table-cell transaction-date">
                    {formatDate(transaction.date)}
                  </td>

                  <td className="table-cell">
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
                  </td>

                  <td className="table-cell">
                    <span
                      className={`transaction-type type-${transaction.type}`}
                    >
                      {transaction.type}
                    </span>
                  </td>

                  <td className="table-cell">
                    <span
                      className={`transaction-amount amount-${transaction.type}`}
                    >
                      {transaction.type === "credit" ? "+" : "-"}
                      {formatCurrency(transaction.amount)}
                    </span>
                  </td>

                  <td className="table-cell transaction-fee">
                    {formatCurrency(transaction.fee ?? 0)}
                  </td>

                  <td className="table-cell">
                    <span className="transaction-status status-successful">
                      Successful
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default TransactionHistory;