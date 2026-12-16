import { useState, useRef } from "react";

import {
  ArrowLeft,
  Download,
  CircleCheck,
  Ban,
  Copy,
  Check,
  ReceiptText,
  Wallet,
  Clock3,
} from "lucide-react";

import { useInvoices } from "../context/InvoicesContext";
import generateInvoicePDF from "../utils/generateInvoicePDF";
import { formatCurrency } from "../utils/transactionUtils";

import "./InvoiceDetails.css";

// FORMAT DATE

function formatDate(date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Lagos",
  }).format(new Date(date));
}

// DISPLAY CURRENCY AMOUNT

function InvoiceCurrencyAmount({ amount }) {
  const formattedAmount = formatCurrency(Math.abs(amount))
    .replace("₦", "")
    .trim();

  return (
    <span className="invoice-currency-amount">
      <span className="invoice-currency-symbol">
        {amount < 0 ? "-₦" : "₦"}
      </span>

      <span className="invoice-currency-value">
        {formattedAmount}
      </span>
    </span>
  );
}

// INVOICE DETAILS

function InvoiceDetails({ invoice, account, onClose }) {
  const { updateInvoiceStatus } = useInvoices();

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [copied, setCopied] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const downloadLock = useRef(false);

  const isRestricted = account.status !== "active";

  const canManage =
    !isRestricted &&
    ["pending", "overdue"].includes(invoice.status);

  const isOutstanding = ["pending", "overdue"].includes(
    invoice.status,
  );

  const amountPaid =
    invoice.status === "paid" ? invoice.total : 0;

  const amountDue = isOutstanding ? invoice.total : 0;

  // SUMMARY CARDS

  const summaryCards = [
    {
      label: "Total Invoice Amount",
      amount: invoice.total,
      icon: ReceiptText,
      type: "total",
    },
    {
      label: "Amount Paid",
      amount: amountPaid,
      icon: CircleCheck,
      type: "paid",
    },
    {
      label: "Outstanding Balance",
      amount: amountDue,
      icon: Wallet,
      type: "outstanding",
    },
  ];

  // DOWNLOAD INVOICE PDF

  async function handleDownloadPDF() {
    if (downloadLock.current) return;

    downloadLock.current = true;

    setError("");
    setIsDownloading(true);

    try {
      await generateInvoicePDF(invoice, account);
    } catch {
      setError("Unable to download invoice. Please try again.");
    } finally {
      downloadLock.current = false;
      setIsDownloading(false);
    }
  }

  // COPY ACCOUNT NUMBER

  async function handleCopyAccount() {
    try {
      await navigator.clipboard.writeText(
        account.accountNumber,
      );

      setCopied(true);
    } catch {
      setError("Unable to copy account number.");
    }
  }

  // UPDATE INVOICE STATUS

  function handleStatusUpdate() {
    setError("");
    setSuccess("");

    if (!canManage || !pendingAction) return;

    try {
      const result = updateInvoiceStatus(
        invoice.id,
        pendingAction,
      );

      if (!result.success) {
        setError(result.message);
        return;
      }

      setSuccess(result.message);
      setPendingAction(null);
    } catch {
      setError("Unable to update invoice. Please try again.");
    }
  }

  return (
    <section className="invoice-details invoice-details-page">
      {/* PAGE TOOLBAR */}

      <div className="invoice-details-toolbar">
        <button
          type="button"
          className="invoice-back-button"
          onClick={onClose}
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Back to invoices
        </button>

        <div className="invoice-details-actions">
          <button
            type="button"
            className="btn invoice-download-button"
            onClick={handleDownloadPDF}
            disabled={isDownloading}
            aria-busy={isDownloading}
          >
            <Download size={17} aria-hidden="true" />

            {isDownloading
              ? "Downloading..."
              : "Download PDF"}
          </button>

          {canManage && (
            <>
              <button
                type="button"
                className="btn invoice-void-button"
                onClick={() => setPendingAction("cancelled")}
              >
                <Ban size={17} aria-hidden="true" />
                Cancel invoice
              </button>

              <button
                type="button"
                className="btn btn-primary invoice-paid-button"
                onClick={() => setPendingAction("paid")}
              >
                <CircleCheck
                  size={17}
                  aria-hidden="true"
                />
                Mark as paid
              </button>
            </>
          )}
        </div>
      </div>

      {/* ACTION CONFIRMATION */}

      {pendingAction && canManage && (
        <div className="invoice-action-confirmation">
          <div className="invoice-confirmation-content">
            <h3 className="invoice-confirmation-title">
              {pendingAction === "paid"
                ? "Confirm payment"
                : "Cancel invoice?"}
            </h3>

            <p className="invoice-confirmation-description">
              {pendingAction === "paid"
                ? "Confirm that you have received payment for this invoice. This will not credit your Ledgr balance."
                : "This invoice will be cancelled and can no longer be marked as paid."}
            </p>
          </div>

          <div className="invoice-confirmation-actions">
            <button
              type="button"
              className="btn invoice-confirmation-back"
              onClick={() => setPendingAction(null)}
            >
              Go back
            </button>

            <button
              type="button"
              className={`btn invoice-confirmation-submit ${
                pendingAction === "cancelled"
                  ? "invoice-confirmation-danger"
                  : ""
              }`}
              onClick={handleStatusUpdate}
            >
              {pendingAction === "paid"
                ? "Confirm payment"
                : "Confirm cancellation"}
            </button>
          </div>
        </div>
      )}

      {/* FEEDBACK */}

      {error && (
        <p
          className="feedback-error invoice-details-error"
          role="alert"
        >
          {error}
        </p>
      )}

      {success && (
        <div
          className="invoice-success-message"
          role="status"
        >
          <CircleCheck size={20} aria-hidden="true" />
          <p>{success}</p>
        </div>
      )}

      {/* INVOICE HEADER */}

      <header className="invoice-details-header">
        <div className="invoice-details-heading">
          <h2 className="invoice-details-title">
            Invoice {invoice.invoiceNumber}
          </h2>

          <p className="invoice-details-description">
            View invoice information, payment status and
            billing details.
          </p>
        </div>

        <span
          className={`invoice-status invoice-status-${invoice.status}`}
        >
          {invoice.status === "paid" && (
            <CircleCheck size={14} aria-hidden="true" />
          )}

          {invoice.status === "pending" && (
            <Clock3 size={14} aria-hidden="true" />
          )}

          {invoice.status === "cancelled" && (
            <Ban size={14} aria-hidden="true" />
          )}

          {invoice.status}
        </span>
      </header>

      {/* INVOICE SUMMARY CARDS */}

      <section
        className="invoice-details-summary-grid"
        aria-label="Invoice financial summary"
      >
        {summaryCards.map(
          ({ label, amount, icon: Icon, type }) => (
            <article
              key={type}
              className={`invoice-details-summary-card invoice-details-summary-${type}`}
            >
              <div className="invoice-details-summary-header">
                <span className="invoice-details-summary-label">
                  {label}
                </span>

                <span className="invoice-details-summary-icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
              </div>

              <strong className="invoice-details-summary-value">
                <InvoiceCurrencyAmount amount={amount} />
              </strong>
            </article>
          ),
        )}
      </section>

      {/* INVOICE AND CUSTOMER INFORMATION */}

      <section className="invoice-details-information">
        <div className="invoice-details-section-header">
          <h3 className="invoice-details-section-title">
            Invoice Information
          </h3>
        </div>

        <div className="invoice-details-information-grid">
          <div className="invoice-details-info-field">
            <span className="invoice-details-info-label">
              Invoice Number
            </span>

            <strong className="invoice-details-info-value">
              {invoice.invoiceNumber}
            </strong>
          </div>

          <div className="invoice-details-info-field">
            <span className="invoice-details-info-label">
              Issued By
            </span>

            <strong className="invoice-details-info-value">
              {invoice.businessName}
            </strong>
          </div>

          <div className="invoice-details-info-field">
            <span className="invoice-details-info-label">
              Issue Date
            </span>

            <strong className="invoice-details-info-value">
              {formatDate(invoice.issueDate)}
            </strong>
          </div>

          <div className="invoice-details-info-field">
            <span className="invoice-details-info-label">
              Due Date
            </span>

            <strong className="invoice-details-info-value">
              {formatDate(invoice.dueDate)}
            </strong>
          </div>

          <div className="invoice-details-info-field">
            <span className="invoice-details-info-label">
              Customer Name
            </span>

            <strong className="invoice-details-info-value">
              {invoice.customerName}
            </strong>
          </div>

          <div className="invoice-details-info-field">
            <span className="invoice-details-info-label">
              Customer Email
            </span>

            <strong className="invoice-details-info-value">
              {invoice.customerEmail || "—"}
            </strong>
          </div>

          <div className="invoice-details-info-field">
            <span className="invoice-details-info-label">
              Payment Status
            </span>

            <strong
              className={`invoice-details-info-value invoice-details-status-value invoice-details-status-${invoice.status}`}
            >
              {invoice.status}
            </strong>
          </div>

          <div className="invoice-details-info-field">
            <span className="invoice-details-info-label">
              Total Items
            </span>

            <strong className="invoice-details-info-value">
              {invoice.items.length}
            </strong>
          </div>
        </div>
      </section>

      {/* INVOICE ITEMS */}

      <section className="invoice-details-items">
        <div className="invoice-details-section-header">
          <div className="invoice-details-section-heading">
            <div className="invoice-details-section-title-row">
              <ReceiptText
                className="invoice-details-section-icon"
                size={20}
                aria-hidden="true"
              />

              <h3 className="invoice-details-section-title">
                Invoice Items
              </h3>

              <span className="invoice-details-item-count">
                {invoice.items.length}
              </span>
            </div>

            <p className="invoice-details-section-description">
              Products and services included in this invoice.
            </p>
          </div>
        </div>

        <div className="invoice-details-table-wrapper">
          <table className="invoice-details-table">
            <thead>
              <tr>
                <th scope="col">Description</th>
                <th scope="col">Quantity</th>
                <th scope="col">Unit Price</th>
                <th scope="col">Amount</th>
              </tr>
            </thead>

            <tbody>
              {invoice.items.map((item) => (
                <tr
                  key={item.id}
                  className="invoice-details-item-row"
                >
                  <td className="invoice-details-item-description">
                    {item.description}
                  </td>

                  <td className="invoice-details-item-quantity">
                    {item.quantity}
                  </td>

                  <td className="invoice-details-item-price">
                    <InvoiceCurrencyAmount
                      amount={item.unitPrice}
                    />
                  </td>

                  <td className="invoice-details-item-amount">
                    <InvoiceCurrencyAmount
                      amount={item.total}
                    />
                  </td>
                </tr>
              ))}
            </tbody>

            <tfoot>
              <tr className="invoice-details-table-total">
                <th scope="row" colSpan={3}>
                  Total Invoice Amount
                </th>

                <td>
                  <InvoiceCurrencyAmount
                    amount={invoice.total}
                  />
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* PAYMENT INFORMATION */}

      {isOutstanding && (
        <section className="invoice-payment-information">
          <div className="invoice-details-section-header">
            <div className="invoice-details-section-heading">
              <div className="invoice-details-section-title-row">
                <Wallet
                  className="invoice-details-section-icon"
                  size={20}
                  aria-hidden="true"
                />

                <h3 className="invoice-details-section-title">
                  Payment Details
                </h3>
              </div>

              <p className="invoice-details-section-description">
                Account information for receiving payment.
              </p>
            </div>
          </div>

          <div className="invoice-payment-grid">
            <div className="invoice-payment-field">
              <span className="invoice-details-info-label">
                Bank Name
              </span>

              <strong className="invoice-details-info-value">
                Ledgr
              </strong>
            </div>

            <div className="invoice-payment-field">
              <span className="invoice-details-info-label">
                Account Name
              </span>

              <strong className="invoice-details-info-value">
                {account.name}
              </strong>
            </div>

            <div className="invoice-payment-field">
              <span className="invoice-details-info-label">
                Account Number
              </span>

              <div className="invoice-payment-account">
                <strong className="invoice-details-info-value">
                  {account.accountNumber}
                </strong>

                <button
                  type="button"
                  className={`invoice-copy-button ${
                    copied ? "is-copied" : ""
                  }`}
                  aria-label={
                    copied
                      ? "Account number copied"
                      : "Copy account number"
                  }
                  onClick={handleCopyAccount}
                >
                  {copied ? (
                    <Check size={16} aria-hidden="true" />
                  ) : (
                    <Copy size={16} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="invoice-payment-field">
              <span className="invoice-details-info-label">
                Payment Reference
              </span>

              <strong className="invoice-details-info-value">
                {invoice.invoiceNumber}
              </strong>
            </div>
          </div>

          <p className="invoice-payment-instruction">
            Please include the invoice number as your
            transaction narration when making payment.
          </p>
        </section>
      )}

      {/* ADDITIONAL NOTES */}

      {invoice.notes && (
        <section className="invoice-details-notes">
          <div className="invoice-details-section-header">
            <h3 className="invoice-details-section-title">
              Additional Notes
            </h3>
          </div>

          <p className="invoice-details-notes-content">
            {invoice.notes}
          </p>
        </section>
      )}
    </section>
  );
}

export default InvoiceDetails;