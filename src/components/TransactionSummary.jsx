import { calculateTransactionFee } from "../utils/transactionFees";

import {
  formatCurrency,
  transactionLabels,
} from "../utils/transactionUtils";

import Loader from "./Loader";

function TransactionSummary({
  transactionType,
  amount,
  recipient,
  narration = "",
  isProcessing = false,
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

  return (
    <section
      className={`transaction-summary ${
        isProcessing ? "transaction-summary-processing" : ""
      }`}
      aria-busy={isProcessing}
    >
      <div className="transaction-summary-header">
        <h2 className="section-title">
          Confirm Transaction
        </h2>

        <p className="section-description">
          {isProcessing
            ? "Please wait while we process your transaction."
            : "Review your transaction details before proceeding."}
        </p>
      </div>

      {isTransfer && recipient && (
        <div className="recipient-details">
          <div className="summary-row">
            <span className="summary-label">
              Recipient Name
            </span>

            <span className="summary-value">
              {recipient.name}
            </span>
          </div>

          <div className="summary-row">
            <span className="summary-label">
              Account Number
            </span>

            <span className="summary-value">
              {recipient.accountNumber}
            </span>
          </div>

          <div className="summary-row">
            <span className="summary-label">Bank</span>

            <span className="summary-value">
              {recipient.bank}
            </span>
          </div>
        </div>
      )}

      <div className="transaction-details">
        <div className="summary-row">
          <span className="summary-label">
            Transaction Type
          </span>

          <span className="summary-value">
            {transactionLabels[transactionType] ||
              transactionType}
          </span>
        </div>

        <div className="summary-row">
          <span className="summary-label">Amount</span>

          <span className="summary-value">
            {formatCurrency(value)}
          </span>
        </div>

        <div className="summary-row">
          <span className="summary-label">
            Transaction Fee
          </span>

          <span className="summary-value">
            {formatCurrency(fee)}
          </span>
        </div>

        <div className="summary-row">
          <span className="summary-label">
            Additional Charges
          </span>

          <span className="summary-value">
            {formatCurrency(0)}
          </span>
        </div>

        {isTransfer && narration.trim() && (
          <div className="summary-row summary-narration-row">
            <span className="summary-label">
              Narration
            </span>

            <span className="summary-value summary-narration-value">
              {narration.trim()}
            </span>
          </div>
        )}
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
          className={`btn btn-primary transaction-confirm-button ${
            isProcessing ? "btn-loading" : ""
          }`}
          type="button"
          onClick={onConfirm}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <Loader
              size={18}
              text="Processing..."
              className="transaction-confirm-loader"
            />
          ) : (
            <span className="transaction-confirm-label">
              Confirm Transaction
            </span>
          )}
        </button>

        <button
          className="btn btn-secondary transaction-cancel-button"
          type="button"
          onClick={onCancel}
          disabled={isProcessing}
        >
          Cancel
        </button>
      </div>
    </section>
  );
}

export default TransactionSummary;