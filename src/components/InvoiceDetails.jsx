import { useState } from "react";
import {
  ArrowLeft,
  Download,
  CircleCheck,
  Ban,
  Copy,
  Check,
} from "lucide-react";

import { useInvoices } from "../context/InvoicesContext";
import generateInvoicePDF from "../utils/generateInvoicePDF";

// FORMAT CURRENCY

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(amount);
}

// FORMAT DATE

function formatDate(date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Lagos",
  }).format(new Date(date));
}

function InvoiceDetails({ invoice, account, onClose }) {
  const { updateInvoiceStatus } = useInvoices();

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [copied, setCopied] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  const isRestricted = account.status !== "active";

  const canManage =
    !isRestricted &&
    ["pending", "overdue"].includes(invoice.status);

  // DOWNLOAD INVOICE PDF

  function handleDownloadPDF() {
    setError("");

    try {
      generateInvoicePDF(invoice, account);
    } catch {
      setError("Unable to download invoice. Please try again.");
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
    <section className="invoice-details">
      {/* DETAILS TOOLBAR */}

      <div className="invoice-details-toolbar">
        <button
          type="button"
          className="invoice-back-button"
          onClick={onClose}
        >
          <ArrowLeft size={18} />
          Back to invoices
        </button>

        <div className="invoice-details-actions">
          <button
            type="button"
            className="btn invoice-download-button"
            onClick={handleDownloadPDF}
          >
            <Download size={17} />
            Download PDF
          </button>

          {canManage && (
            <>
              <button
                type="button"
                className="btn invoice-void-button"
                onClick={() => setPendingAction("cancelled")}
              >
                <Ban size={17} />
                Cancel invoice
              </button>

              <button
                type="button"
                className="btn invoice-paid-button"
                onClick={() => setPendingAction("paid")}
              >
                <CircleCheck size={17} />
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
            <h3>
              {pendingAction === "paid"
                ? "Confirm payment"
                : "Cancel invoice?"}
            </h3>

            <p>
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
        <p className="feedback-error" role="alert">
          {error}
        </p>
      )}

      {success && (
        <div className="invoice-success-message" role="status">
          <CircleCheck size={20} />
          <p>{success}</p>
        </div>
      )}

      {/* INVOICE DOCUMENT */}

      <article className="invoice-document">
        <header className="invoice-document-header">
          <div className="invoice-document-business">
            <span className="invoice-document-brand">
              Ledgr.
            </span>

            <h2 className="invoice-business-name">
              {invoice.businessName}
            </h2>
          </div>

          <div className="invoice-document-reference">
            <h2 className="invoice-document-title">
              INVOICE
            </h2>

            <p className="invoice-document-number">
              {invoice.invoiceNumber}
            </p>

            <span
              className={`invoice-status invoice-status-${invoice.status}`}
            >
              {invoice.status}
            </span>
          </div>
        </header>

        {/* BILLING INFORMATION */}

        <section className="invoice-billing-information">
          <div className="invoice-bill-to">
            <span className="invoice-document-label">
              Bill to
            </span>

            <h3 className="invoice-billing-name">
              {invoice.customerName}
            </h3>

            <p className="invoice-billing-email">
              {invoice.customerEmail}
            </p>
          </div>

          <div className="invoice-document-dates">
            <div className="invoice-date-row">
              <span>Issue date</span>
              <strong>
                {formatDate(invoice.issueDate)}
              </strong>
            </div>

            <div className="invoice-date-row">
              <span>Due date</span>
              <strong>
                {formatDate(invoice.dueDate)}
              </strong>
            </div>
          </div>
        </section>

        {/* INVOICE ITEMS */}

        <div className="invoice-document-table-wrapper">
          <table className="invoice-document-table">
            <thead>
              <tr>
                <th scope="col">Description</th>
                <th scope="col">Qty</th>
                <th scope="col">Unit price</th>
                <th scope="col">Amount</th>
              </tr>
            </thead>

            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.description}</td>
                  <td>{item.quantity}</td>
                  <td>{formatCurrency(item.unitPrice)}</td>
                  <td>{formatCurrency(item.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* TOTALS */}

        <section className="invoice-document-totals">
          <div className="invoice-document-subtotal">
            <span>Subtotal</span>
            <span>{formatCurrency(invoice.total)}</span>
          </div>

          <div className="invoice-document-grand-total">
            <span>Total amount</span>
            <strong>
              {formatCurrency(invoice.total)}
            </strong>
          </div>

          <div className="invoice-document-balance">
            <span>Amount due</span>

            <strong>
              {formatCurrency(
                ["paid", "cancelled"].includes(invoice.status)
                  ? 0
                  : invoice.total,
              )}
            </strong>
          </div>
        </section>

        {/* PAYMENT INFORMATION */}

        {["pending", "overdue"].includes(invoice.status) && (
          <section className="invoice-payment-information">
            <h3 className="invoice-document-section-title">
              Payment details
            </h3>

            <div className="invoice-payment-grid">
              <div className="invoice-payment-field">
                <span>Bank name</span>
                <strong>Ledgr</strong>
              </div>

              <div className="invoice-payment-field">
                <span>Account name</span>
                <strong>{account.name}</strong>
              </div>

              <div className="invoice-payment-field">
                <span>Account number</span>

                <div className="invoice-payment-account">
                  <strong>{account.accountNumber}</strong>

                  <button
                    type="button"
                    className="invoice-copy-button"
                    aria-label="Copy account number"
                    onClick={handleCopyAccount}
                  >
                    {copied ? (
                      <Check size={16} />
                    ) : (
                      <Copy size={16} />
                    )}
                  </button>
                </div>
              </div>

              <div className="invoice-payment-field">
                <span>Payment reference</span>
                <strong>{invoice.invoiceNumber}</strong>
              </div>
            </div>

            <p className="invoice-payment-instruction">
              Please include the invoice number as your
              transaction narration when making payment.
            </p>
          </section>
        )}

        {/* NOTES */}

        {invoice.notes && (
          <section className="invoice-document-notes">
            <h3 className="invoice-document-section-title">
              Additional notes
            </h3>

            <p>{invoice.notes}</p>
          </section>
        )}

        {/* DOCUMENT FOOTER */}

        <footer className="invoice-document-footer">
          <p>Thank you for your business.</p>

          <span>Generated with Ledgr.</span>
        </footer>
      </article>
    </section>
  );
}

export default InvoiceDetails;