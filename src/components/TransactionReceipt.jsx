import { useState } from "react";
import { UserPlus, Check } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useAccounts } from "../context/AccountsContext";
import {
  transactionLabels,
  formatCurrency,
  formatDate,
} from "../utils/transactionUtils";

function TransactionReceipt({ transaction, onClose }) {
  const { user } = useAuth();
  const { getBeneficiaries, addBeneficiary } = useAccounts();

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const isCredit = transaction.type === "credit";

  // CHECK IF TRANSACTION IS AN OUTGOING TRANSFER

  const isOutgoingTransfer =
    transaction.type === "debit" &&
    transaction.transactionType === "internal-transfer" &&
    Boolean(transaction.recipientNumber);

  // GET SAVED BENEFICIARIES

  const beneficiaries = getBeneficiaries(user.accountNumber);

  // CHECK IF RECIPIENT IS ALREADY SAVED

  const isBeneficiarySaved = beneficiaries.some(
    (beneficiary) =>
      beneficiary.accountNumber === transaction.recipientNumber &&
      beneficiary.bank === transaction.recipientBank
  );

  // SAVE BENEFICIARY

  function handleSaveBeneficiary() {
    const result = addBeneficiary(
      user.accountNumber,
      transaction.recipientNumber
    );

    setMessage(result.message);
    setMessageType(result.success ? "success" : "error");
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

      {message && (
        <p
          className={`feedback-message feedback-${messageType}`}
          role="status"
        >
          {message}
        </p>
      )}

      <div className="receipt-actions">
        {isOutgoingTransfer && (
          <button
            className={`btn btn-secondary save-beneficiary-button ${
              isBeneficiarySaved ? "beneficiary-saved" : ""
            }`}
            type="button"
            onClick={handleSaveBeneficiary}
            disabled={isBeneficiarySaved}
          >
            {isBeneficiarySaved ? (
              <Check
                className="beneficiary-button-icon"
                size={18}
              />
            ) : (
              <UserPlus
                className="beneficiary-button-icon"
                size={18}
              />
            )}

            <span className="beneficiary-button-label">
              {isBeneficiarySaved
                ? "Beneficiary Saved"
                : "Save Beneficiary"}
            </span>
          </button>
        )}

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