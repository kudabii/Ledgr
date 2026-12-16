import { useState, useRef } from "react";

import {
  ArrowLeft,
  CheckCircle2,
  UsersRound,
  ChevronDown,
  Download,
  Wallet,
  ReceiptText,
} from "lucide-react";

import { formatCurrency } from "../utils/transactionUtils";
import { downloadBulkPaymentReceipt } from "../utils/bulkPaymentPdf";

import "./BulkPaymentDetails.css";

// FORMAT DATE

function formatDate(date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Lagos",
  }).format(new Date(date));
}

// DISPLAY CURRENCY AMOUNT

function BulkReceiptAmount({ amount }) {
  const formattedAmount = formatCurrency(
    Math.abs(amount),
  )
    .replace("₦", "")
    .trim();

  return (
    <span className="bulk-receipt-currency">
      <span className="bulk-receipt-currency-symbol">
        {amount < 0 ? "-₦" : "₦"}
      </span>

      <span className="bulk-receipt-currency-value">
        {formattedAmount}
      </span>
    </span>
  );
}

// INDIVIDUAL PAYMENT ROW

function BulkPaymentRow({ payment }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      <tr className="bulk-details-payment-row">
        <td>
          <div className="bulk-details-recipient">
            <strong className="bulk-details-recipient-name">
              {payment.recipient}
            </strong>

            <span className="bulk-details-recipient-account">
              {payment.recipientNumber} · Ledgr
            </span>
          </div>
        </td>

        <td className="bulk-details-payment-value">
          <BulkReceiptAmount amount={payment.amount} />
        </td>

        <td className="bulk-details-payment-fee">
          <BulkReceiptAmount amount={payment.fee} />
        </td>

        <td className="bulk-details-payment-debit">
          <BulkReceiptAmount
            amount={
              Number(payment.amount) + Number(payment.fee)
            }
          />
        </td>

        <td>
          <span className="bulk-details-payment-status">
            <CheckCircle2 size={13} aria-hidden="true" />
            Successful
          </span>
        </td>

        <td className="bulk-details-payment-action">
          <button
            className={`bulk-payment-expand-button ${
              isExpanded ? "is-expanded" : ""
            }`}
            type="button"
            aria-expanded={isExpanded}
            aria-controls={`payment-details-${payment.id}`}
            aria-label={`${
              isExpanded ? "Hide" : "View"
            } payment details for ${payment.recipient}`}
            onClick={() => setIsExpanded((prev) => !prev)}
          >
            <ChevronDown
              className="bulk-payment-expand-icon"
              size={18}
              aria-hidden="true"
            />
          </button>
        </td>
      </tr>

      {/* EXPANDABLE TRANSACTION DETAILS */}

      <tr
        className="bulk-details-expanded-row"
        id={`payment-details-${payment.id}`}
        hidden={!isExpanded}
      >
        <td colSpan={6}>
          <div className="bulk-details-payment-meta">
            <div className="bulk-details-meta-item">
              <span className="bulk-details-meta-label">
                Narration
              </span>

              <strong className="bulk-details-meta-value">
                {payment.narration || "—"}
              </strong>
            </div>

            <div className="bulk-details-meta-item">
              <span className="bulk-details-meta-label">
                Transaction Reference
              </span>

              <strong className="bulk-details-meta-value bulk-transaction-reference">
                {payment.id}
              </strong>
            </div>
          </div>
        </td>
      </tr>
    </>
  );
}

// BULK PAYMENT DETAILS

function BulkPaymentDetails({
  batch,
  onClose,
  isNewBatch = false,
}) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  const downloadLock = useRef(false);

  if (!batch) return null;

  const batchReference =
    `BP-${batch.id.slice(0, 8).toUpperCase()}`;

  // DOWNLOAD RECEIPT

  async function handleDownloadReceipt() {
    if (downloadLock.current) return;

    downloadLock.current = true;

    setIsDownloading(true);
    setDownloadError("");

    try {
      await downloadBulkPaymentReceipt(batch);
    } catch (error) {
      console.error(
        "Bulk payment receipt download failed:",
        error,
      );

      setDownloadError(
        "Unable to download receipt. Please try again.",
      );
    } finally {
      downloadLock.current = false;
      setIsDownloading(false);
    }
  }

  // BATCH SUMMARY

  const summaryCards = [
    {
      label: "Total Amount",
      amount: batch.totalAmount,
      icon: Wallet,
      type: "amount",
    },
    {
      label: "Transaction Fees",
      amount: batch.totalFees,
      icon: ReceiptText,
      type: "fees",
    },
    {
      label: "Total Debited",
      amount: batch.totalDebit,
      icon: Wallet,
      type: "debit",
    },
  ];

  return (
    <section className="bulk-details-section">
      {/* PAGE TOOLBAR */}

      <div className="bulk-details-toolbar">
        <button
          className="bulk-back-button bulk-details-back-button"
          type="button"
          onClick={onClose}
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Back to Bulk Payments
        </button>

        <button
          className="btn btn-primary bulk-details-download-button"
          type="button"
          onClick={handleDownloadReceipt}
          disabled={isDownloading}
          aria-busy={isDownloading}
        >
          <Download size={17} aria-hidden="true" />

          {isDownloading
            ? "Downloading..."
            : "Download Receipt"}
        </button>
      </div>

      {/* SUCCESS NOTIFICATION */}

      {isNewBatch && (
        <div
          className="bulk-details-success-banner"
          role="status"
        >
          <CheckCircle2 size={22} aria-hidden="true" />

          <div className="bulk-details-success-content">
            <strong>Bulk payment successful</strong>

            <p>
              All {batch.paymentCount} payments were
              completed successfully.
            </p>
          </div>
        </div>
      )}

      {/* DOWNLOAD ERROR */}

      {downloadError && (
        <p
          className="bulk-details-download-error"
          role="alert"
        >
          {downloadError}
        </p>
      )}

      {/* BATCH HEADER */}

      <header className="bulk-details-header">
        <div className="bulk-details-heading">
          <h2 className="bulk-details-title">
            Payment Batch Details
          </h2>

          <p className="bulk-details-description">
            View payment information and individual
            transactions in this batch.
          </p>
        </div>

        <span className="bulk-status bulk-status-completed">
          <CheckCircle2 size={14} aria-hidden="true" />
          Completed
        </span>
      </header>

      {/* SUMMARY CARDS */}

      <div className="bulk-details-summary-grid">
        {summaryCards.map(
          ({ label, amount, icon: Icon, type }) => (
            <article
              className={`bulk-details-summary-card bulk-details-summary-${type}`}
              key={type}
            >
              <div className="bulk-details-summary-header">
                <span className="bulk-details-summary-label">
                  {label}
                </span>

                <span className="bulk-details-summary-icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
              </div>

              <strong className="bulk-details-summary-value">
                <BulkReceiptAmount amount={amount} />
              </strong>
            </article>
          ),
        )}
      </div>

      {/* BATCH INFORMATION */}

      <section className="bulk-details-information">
        <div className="bulk-details-information-header">
          <h3 className="bulk-details-section-title">
            Batch Information
          </h3>
        </div>

        <div className="bulk-details-information-grid">
          <div className="bulk-details-row">
            <span className="bulk-details-label">
              Batch Reference
            </span>

            <strong className="bulk-details-value">
              {batchReference}
            </strong>
          </div>

          <div className="bulk-details-row">
            <span className="bulk-details-label">
              Date and Time
            </span>

            <strong className="bulk-details-value">
              {formatDate(batch.date)}
            </strong>
          </div>

          <div className="bulk-details-row">
            <span className="bulk-details-label">
              Total Payments
            </span>

            <strong className="bulk-details-value">
              {batch.paymentCount}
            </strong>
          </div>

          <div className="bulk-details-row">
            <span className="bulk-details-label">
              Payment Status
            </span>

            <strong className="bulk-details-value bulk-details-completed-value">
              Completed
            </strong>
          </div>
        </div>
      </section>

      {/* INDIVIDUAL PAYMENTS */}

      <section className="bulk-details-payments">
        <div className="bulk-details-payments-header">
          <div className="bulk-details-payments-heading">
            <div className="bulk-details-payments-title-row">
              <UsersRound
                className="bulk-details-payments-icon"
                size={20}
                aria-hidden="true"
              />

              <h3 className="bulk-details-payments-title">
                Individual Payments
              </h3>

              <span className="bulk-details-payment-count">
                {batch.paymentCount}
              </span>
            </div>

            <p className="bulk-details-payments-description">
              View all recipient transactions included
              in this payment batch.
            </p>
          </div>
        </div>

        <div className="bulk-details-table-wrapper">
          <table className="bulk-details-table">
            <thead>
              <tr>
                <th scope="col">Recipient</th>
                <th scope="col">Amount</th>
                <th scope="col">Fee</th>
                <th scope="col">Total Debited</th>
                <th scope="col">Status</th>
                <th scope="col">Action</th>
              </tr>
            </thead>

            <tbody>
              {batch.payments.map((payment) => (
                <BulkPaymentRow
                  key={payment.id}
                  payment={payment}
                />
              ))}
            </tbody>

            <tfoot>
              <tr className="bulk-details-table-total">
                <th scope="row">Total</th>

                <td>
                  <BulkReceiptAmount
                    amount={batch.totalAmount}
                  />
                </td>

                <td>
                  <BulkReceiptAmount
                    amount={batch.totalFees}
                  />
                </td>

                <td>
                  <BulkReceiptAmount
                    amount={batch.totalDebit}
                  />
                </td>

                <td colSpan={2}>
                  {batch.paymentCount} payments
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* PAGE ACTIONS */}

      {isNewBatch && (
        <div className="bulk-details-actions">
          <button
            className="btn btn-primary bulk-details-done-button"
            type="button"
            onClick={onClose}
          >
            Done
          </button>
        </div>
      )}
    </section>
  );
}

export default BulkPaymentDetails;