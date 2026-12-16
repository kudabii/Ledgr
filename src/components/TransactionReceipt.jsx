import { useState, useRef } from "react";
import {
  UserPlus,
  Check,
  Download,
  Share2,
  X,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useAccounts } from "../context/AccountsContext";

import {
  transactionLabels,
  formatCurrency,
  formatDate,
} from "../utils/transactionUtils";

import {
  downloadReceiptPdf,
  shareReceiptPdf,
} from "../utils/receiptPdf";

import Loader from "./Loader";

import "./TransactionReceipt.css";

// RECEIPT CURRENCY AMOUNT

function ReceiptAmount({ amount }) {
  const formattedAmount = formatCurrency(Math.abs(amount))
    .replace("₦", "")
    .trim();

  return (
    <span className="receipt-currency-amount">
      <span className="receipt-currency-symbol">
        {amount < 0 ? "-₦" : "₦"}
      </span>

      <span className="receipt-currency-value">
        {formattedAmount}
      </span>
    </span>
  );
}

// RECEIPT DETAIL ROW

function ReceiptRow({ label, value, className = "" }) {
  return (
    <div className={`receipt-row ${className}`}>
      <span className="receipt-label">{label}</span>
      <span className="receipt-value">{value}</span>
    </div>
  );
}

function TransactionReceipt({
  transaction,
  onClose,
  isHistorical = false,
}) {
  const { user } = useAuth();

  const {
    getAccount,
    getBeneficiaries,
    addBeneficiary,
  } = useAccounts();

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [activeAction, setActiveAction] = useState(null);

  const actionLock = useRef(false);

  const account = getAccount(user.accountNumber);

  const isCredit = transaction.type === "credit";

  const narration = transaction.narration?.trim() || "";

  const recipientName =
    transaction.recipientName || transaction.recipient;

  const senderName =
    transaction.senderName || transaction.sender;

  const partyName = isCredit ? senderName : recipientName;

  const partyNumber = isCredit
    ? transaction.senderNumber
    : transaction.recipientNumber;

  const partyBank = isCredit
    ? transaction.senderBank
    : transaction.recipientBank;

  // CALCULATE TRANSACTION TOTAL INCLUDING FEES

  const amount = Number(transaction.amount);
  const fee = Number(transaction.fee ?? 0);

  const total =
    Math.round(
      (isCredit ? amount - fee : amount + fee) * 100,
    ) / 100;

  const transactionLabel =
    transactionLabels[transaction.transactionType] ||
    transaction.transactionType;

  const isProcessing = activeAction !== null;

  // BENEFICIARY INFORMATION

  const isOutgoingTransfer =
    !isCredit &&
    transaction.transactionType === "internal-transfer" &&
    Boolean(transaction.recipientNumber);

  const beneficiaries = getBeneficiaries(user.accountNumber);

  const isBeneficiarySaved = beneficiaries.some(
    (beneficiary) =>
      beneficiary.accountNumber === transaction.recipientNumber &&
      beneficiary.bank === (transaction.recipientBank || "Ledgr"),
  );

  const canSaveBeneficiary =
    !isHistorical &&
    isOutgoingTransfer &&
    account?.status === "active";

  // DISPLAY FEEDBACK

  function showMessage(text, type) {
    setMessage(text);
    setMessageType(type);
  }

  // SAVE BENEFICIARY

  function handleSaveBeneficiary() {
    if (
      !canSaveBeneficiary ||
      isBeneficiarySaved ||
      actionLock.current
    ) {
      return;
    }

    const result = addBeneficiary(
      user.accountNumber,
      transaction.recipientNumber,
    );

    showMessage(
      result.message,
      result.success ? "success" : "error",
    );
  }

  // DOWNLOAD RECEIPT

  async function handleDownloadReceipt() {
    if (actionLock.current) return;

    actionLock.current = true;
    setActiveAction("download");
    setMessage("");

    try {
      await downloadReceiptPdf(transaction);

      showMessage(
        "Receipt download started.",
        "success",
      );
    } catch {
      showMessage(
        "Unable to download receipt. Please try again.",
        "error",
      );
    } finally {
      actionLock.current = false;
      setActiveAction(null);
    }
  }

  // SHARE RECEIPT

  async function handleShareReceipt() {
    if (actionLock.current) return;

    actionLock.current = true;
    setActiveAction("share");
    setMessage("");

    try {
      const result = await shareReceiptPdf(transaction);

      if (result === "shared") {
        showMessage(
          "Receipt sent to your sharing application.",
          "success",
        );
      } else {
        showMessage(
          "Direct sharing is unavailable. Receipt downloaded instead.",
          "success",
        );
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        showMessage(
          "Unable to share receipt. Please try again.",
          "error",
        );
      }
    } finally {
      actionLock.current = false;
      setActiveAction(null);
    }
  }

  return (
    <section className="transaction-receipt receipt-compact">
      {/* RECEIPT HEADER */}

      <header className="receipt-header">
        <div className="receipt-success-indicator">
          <Check
            className="receipt-success-icon"
            size={24}
            strokeWidth={2.5}
            aria-hidden="true"
          />

          <span className="receipt-status">
            Successful
          </span>
        </div>

        <h2 className="receipt-amount">
          <ReceiptAmount amount={total} />
        </h2>

        <p className="receipt-transaction-description">
          {transactionLabel}
          {" · "}
          {isCredit ? "Credit" : "Debit"}
        </p>
      </header>

      {/* SENDER OR RECIPIENT */}

      {partyName && (
        <section className="receipt-party-card">
          <span className="receipt-party-label">
            {isCredit ? "Received from" : "Transferred to"}
          </span>

          <h3 className="receipt-party-name">
            {partyName}
          </h3>

          <p className="receipt-party-account">
            {partyNumber}
            {partyNumber && partyBank ? " · " : ""}
            {partyBank}
          </p>
        </section>
      )}

      {/* TRANSACTION DETAILS */}

      <div className="receipt-details">
        <ReceiptRow
          label="Transaction fee"
          value={<ReceiptAmount amount={fee} />}
        />

        <ReceiptRow
          label={isCredit ? "Total credited" : "Total deducted"}
          value={<ReceiptAmount amount={total} />}
          className="receipt-total"
        />

        <ReceiptRow
          label="Date and time"
          value={formatDate(transaction.date)}
        />

        {narration && (
          <ReceiptRow
            label="Narration"
            value={narration}
            className="receipt-narration-row"
          />
        )}
      </div>

      {/* TRANSACTION REFERENCE */}

      <div className="receipt-reference-section">
        <span className="receipt-reference-label">
          Transaction reference
        </span>

        <span className="receipt-reference-number">
          {transaction.id}
        </span>
      </div>

      {/* RECEIPT FEEDBACK */}

      {message && (
        <p
          className={`feedback-message feedback-${messageType}`}
          role="status"
        >
          {message}
        </p>
      )}

      {/* DOWNLOAD AND SHARE */}

      <div className="receipt-export-actions">
        <button
          className="btn btn-secondary receipt-download-button"
          type="button"
          onClick={handleDownloadReceipt}
          disabled={isProcessing}
          aria-busy={activeAction === "download"}
        >
          {activeAction === "download" ? (
            <Loader size={17} />
          ) : (
            <Download
              className="receipt-export-icon"
              size={17}
            />
          )}

          <span className="receipt-export-label">
            {activeAction === "download"
              ? "Downloading..."
              : "Download PDF"}
          </span>
        </button>

        <button
          className="btn btn-secondary receipt-share-button"
          type="button"
          onClick={handleShareReceipt}
          disabled={isProcessing}
          aria-busy={activeAction === "share"}
        >
          {activeAction === "share" ? (
            <Loader size={17} />
          ) : (
            <Share2
              className="receipt-export-icon"
              size={17}
            />
          )}

          <span className="receipt-export-label">
            {activeAction === "share"
              ? "Sharing..."
              : "Share receipt"}
          </span>
        </button>
      </div>

      {/* RECEIPT ACTIONS */}

      <div className="receipt-actions">
        {canSaveBeneficiary && (
          <button
            className={`btn btn-secondary save-beneficiary-button ${
              isBeneficiarySaved ? "beneficiary-saved" : ""
            }`}
            type="button"
            onClick={handleSaveBeneficiary}
            disabled={isBeneficiarySaved || isProcessing}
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
                ? "Beneficiary saved"
                : "Save beneficiary"}
            </span>
          </button>
        )}

        <button
          className="receipt-close-button"
          type="button"
          onClick={onClose}
          disabled={isProcessing}
          aria-label="Close receipt"
        >
          <X className="receipt-close-icon" size={20} />
        </button>
      </div>
    </section>
  );
}
export default TransactionReceipt;