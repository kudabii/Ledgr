import {
  ArrowLeft,
  CheckCircle2,
  UsersRound,
} from "lucide-react";

import { formatCurrency } from "../utils/transactionUtils";

import "./BulkPaymentDetails.css";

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

function BulkPaymentDetails({
  batch,
  onClose,
  isNewBatch = false,
}) {
  if (!batch) return null;

  return (
    <section className="bulk-details-section">
      <button
        className="bulk-back-button"
        type="button"
        onClick={onClose}
      >
        <ArrowLeft size={18} aria-hidden="true" />
        Back to Bulk Payments
      </button>

      {/* BATCH STATUS */}

      <div className="bulk-details-header">
        <span className="bulk-details-success-icon">
          <CheckCircle2 size={36} aria-hidden="true" />
        </span>

        <h2 className="bulk-details-title">
          {isNewBatch
            ? "Bulk Payment Successful"
            : "Payment Batch Details"}
        </h2>

        <p className="bulk-details-description">
          All {batch.paymentCount} payments were completed
          successfully.
        </p>

        <strong className="bulk-details-amount">
          {formatCurrency(batch.totalAmount)}
        </strong>

        <span className="bulk-status bulk-status-completed">
          Completed
        </span>
      </div>

      {/* BATCH INFORMATION */}

      <div className="bulk-details-information">
        <div className="bulk-details-row">
          <span>Batch Reference</span>
          <strong>
            BP-{batch.id.slice(0, 8).toUpperCase()}
          </strong>
        </div>

        <div className="bulk-details-row">
          <span>Date and Time</span>
          <strong>{formatDate(batch.date)}</strong>
        </div>

        <div className="bulk-details-row">
          <span>Total Payments</span>
          <strong>{batch.paymentCount}</strong>
        </div>

        <div className="bulk-details-row">
          <span>Total Amount</span>
          <strong>
            {formatCurrency(batch.totalAmount)}
          </strong>
        </div>

        <div className="bulk-details-row">
          <span>Transaction Fees</span>
          <strong>
            {formatCurrency(batch.totalFees)}
          </strong>
        </div>

        <div className="bulk-details-row bulk-details-total">
          <span>Total Deduction</span>
          <strong>
            {formatCurrency(batch.totalDebit)}
          </strong>
        </div>
      </div>

      {/* INDIVIDUAL PAYMENTS */}

      <div className="bulk-details-payments">
        <div className="bulk-details-payments-header">
          <UsersRound size={20} aria-hidden="true" />

          <h3 className="bulk-details-payments-title">
            Individual Payments
          </h3>

          <span className="bulk-details-payment-count">
            {batch.paymentCount}
          </span>
        </div>

        <div className="bulk-details-payment-list">
          {batch.payments.map((payment) => (
            <article
              className="bulk-details-payment-card"
              key={payment.id}
            >
              <div className="bulk-details-payment-main">
                <div className="bulk-details-recipient">
                  <strong className="bulk-details-recipient-name">
                    {payment.recipient}
                  </strong>

                  <span className="bulk-details-recipient-account">
                    {payment.recipientNumber} · Ledgr
                  </span>
                </div>

                <div className="bulk-details-payment-amount">
                  <strong>
                    {formatCurrency(payment.amount)}
                  </strong>

                  <span className="bulk-details-payment-status">
                    <CheckCircle2
                      size={14}
                      aria-hidden="true"
                    />
                    Successful
                  </span>
                </div>
              </div>

              <div className="bulk-details-payment-meta">
                <div className="bulk-details-meta-item">
                  <span>Narration</span>
                  <strong>{payment.narration}</strong>
                </div>

                <div className="bulk-details-meta-item">
                  <span>Transaction Fee</span>
                  <strong>
                    {formatCurrency(payment.fee)}
                  </strong>
                </div>

                <div className="bulk-details-meta-item">
                  <span>Transaction Reference</span>
                  <strong className="bulk-transaction-reference">
                    {payment.id}
                  </strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* ACTIONS */}

      <div className="bulk-details-actions">
        <button
          className="btn btn-primary bulk-details-done-button"
          type="button"
          onClick={onClose}
        >
          {isNewBatch ? "Done" : "Close Details"}
        </button>
      </div>
    </section>
  );
}

export default BulkPaymentDetails;