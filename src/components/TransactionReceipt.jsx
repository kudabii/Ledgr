function TransactionReceipt({ transaction, onClose }) {
  const isCredit = transaction.type === "credit";

  const transactionLabels = {
    deposit: "Deposit",
    withdraw: "Withdrawal",
    "internal-transfer": "Internal Transfer",
    "external-transfer": "External Transfer",
  };

  function formatCurrency(value) {
    return Number(value).toLocaleString("en-NG", {
      style: "currency",
      currency: "NGN",
    });
  }

  function formatDate(date) {
    return new Date(date).toLocaleString("en-NG", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Africa/Lagos",
    });
  }

  return (
    <section className="transaction-receipt">
      <div className="receipt-header">
        <h2 className="receipt-title">
          Transaction Successful
        </h2>

        <p className="receipt-status text-success">
          Successful
        </p>

        <h3 className="receipt-amount">
          {formatCurrency(transaction.amount)}
        </h3>
      </div>

      <div className="receipt-details">
        <div className="receipt-row">
          <span className="receipt-label">
            Transaction Type
          </span>

          <span className="receipt-value">
            {transactionLabels[transaction.transactionType] ||
              transaction.transactionType}
          </span>
        </div>

        {transaction.recipient && (
          <div className="receipt-recipient-details">
            <div className="receipt-row">
              <span className="receipt-label">
                Recipient Name
              </span>

              <span className="receipt-value">
                {transaction.recipient}
              </span>
            </div>

            <div className="receipt-row">
              <span className="receipt-label">
                Account Number
              </span>

              <span className="receipt-value">
                {transaction.recipientNumber}
              </span>
            </div>

            <div className="receipt-row">
              <span className="receipt-label">
                Recipient Bank
              </span>

              <span className="receipt-value">
                {transaction.recipientBank}
              </span>
            </div>
          </div>
        )}

        <div className="receipt-row">
          <span className="receipt-label">Amount</span>

          <span className="receipt-value">
            {formatCurrency(transaction.amount)}
          </span>
        </div>

        <div className="receipt-row">
          <span className="receipt-label">
            Transaction Fee
          </span>

          <span className="receipt-value">
            {formatCurrency(transaction.fee)}
          </span>
        </div>

        <div className="receipt-row">
          <span className="receipt-label">
            Additional Charges
          </span>

          <span className="receipt-value">
            {formatCurrency(0)}
          </span>
        </div>

        <div className="receipt-row receipt-total">
          <span className="receipt-label">
            {isCredit ? "Total Credited" : "Total Deducted"}
          </span>

          <span className="receipt-value">
            {formatCurrency(transaction.total)}
          </span>
        </div>

        <div className="receipt-row">
          <span className="receipt-label">
            Transaction Date
          </span>

          <span className="receipt-value">
            {formatDate(transaction.date)}
          </span>
        </div>

        <div className="receipt-row">
          <span className="receipt-label">
            Transaction Reference
          </span>

          <span className="receipt-value receipt-reference">
            {transaction.id}
          </span>
        </div>
      </div>

      <div className="receipt-actions">
        <button
          className="btn btn-primary"
          type="button"
          onClick={onClose}
        >
          Done
        </button>
      </div>
    </section>
  );
}

export default TransactionReceipt;