import { calculateTransactionFee } from "../utils/transactionFees";

function TransactionSummary({
  transactionType,
  amount,
  recipient,
  onConfirm,
  onCancel,
}) {
  const value = Number(amount);
  const fee = calculateTransactionFee(transactionType, value);

  const isDeposit = transactionType === "deposit";

  const isTransfer =
    transactionType === "internal-transfer" ||
    transactionType === "external-transfer";

  const total = isDeposit ? value - fee : value + fee;

  function formatCurrency(value) {
    return value.toLocaleString("en-NG", {
      style: "currency",
      currency: "NGN",
    });
  }

  return (
    <section className="transaction-summary">
      <div className="transaction-summary-header">
        <h2 className="section-title">Confirm Transaction</h2>

        <p className="section-description">
          Review your transaction details before proceeding.
        </p>
      </div>

      {isTransfer && recipient && (
        <div className="recipient-details">
          <div className="summary-row">
            <span className="summary-label">Recipient Name</span>
            <span className="summary-value">{recipient.name}</span>
          </div>

          <div className="summary-row">
            <span className="summary-label">Account Number</span>
            <span className="summary-value">
              {recipient.accountNumber}
            </span>
          </div>

          <div className="summary-row">
            <span className="summary-label">Bank</span>
            <span className="summary-value">{recipient.bank}</span>
          </div>
        </div>
      )}

      <div className="transaction-details">
        <div className="summary-row">
          <span className="summary-label">Transaction Type</span>
          <span className="summary-value">{transactionType}</span>
        </div>

        <div className="summary-row">
          <span className="summary-label">Amount</span>
          <span className="summary-value">
            {formatCurrency(value)}
          </span>
        </div>

        <div className="summary-row">
          <span className="summary-label">Transaction Fee</span>
          <span className="summary-value">
            {formatCurrency(fee)}
          </span>
        </div>

        <div className="summary-row">
          <span className="summary-label">Additional Charges</span>
          <span className="summary-value">
            {formatCurrency(0)}
          </span>
        </div>
      </div>

      <div className="summary-total">
        <span className="summary-total-label">
          {isDeposit ? "Total Credited" : "Total Deduction"}
        </span>

        <span className="summary-total-value">
          {formatCurrency(total)}
        </span>
      </div>

      <div className="transaction-summary-actions">
        <button
          className="btn btn-primary"
          type="button"
          onClick={onConfirm}
        >
          Confirm Transaction
        </button>

        <button
          className="btn btn-secondary"
          type="button"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </section>
  );
}

export default TransactionSummary;