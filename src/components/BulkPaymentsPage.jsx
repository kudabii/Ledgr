import { useSearchParams } from "react-router-dom";
import {
  Plus,
  UsersRound,
  Wallet,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useAccounts } from "../context/AccountsContext";
import { formatCurrency } from "../utils/transactionUtils";

import DashboardHeader from "./DashboardHeader";
import CreateBulkPayment from "./CreateBulkPayment";
import BulkPaymentDetails from "./BulkPaymentDetails";

import "./BulkPaymentsPage.css";

// FORMAT DATE

function formatDate(date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  }).format(new Date(date));
}

// DISPLAY CURRENCY AMOUNT

function BulkCurrencyAmount({ amount }) {
  const formattedAmount = formatCurrency(
    Math.abs(amount),
  )
    .replace("₦", "")
    .trim();

  return (
    <span className="bulk-currency-amount">
      <span className="bulk-currency-symbol">
        {amount < 0 ? "-₦" : "₦"}
      </span>

      <span className="bulk-currency-value">
        {formattedAmount}
      </span>
    </span>
  );
}

function BulkPaymentsPage() {
  const { user } = useAuth();
  const { getAccount, getBulkPayments } = useAccounts();

  const [searchParams, setSearchParams] = useSearchParams();

  const account = getAccount(user.accountNumber);

  if (!account || account.type !== "business") {
    return (
      <p className="feedback-error">
        Bulk payments are only available to business accounts.
      </p>
    );
  }

  const isRestricted = account.status !== "active";

  const batches = [...getBulkPayments(account.accountNumber)].sort(
    (a, b) => new Date(b.date) - new Date(a.date),
  );

  // URL VIEW PARAMETERS

  const view = searchParams.get("view");
  const batchId = searchParams.get("batch");

  const isCreatingBatch =
    view === "create" && !isRestricted;

  const selectedBatch = batches.find(
    (batch) => batch.id === batchId,
  );

  const isNewBatch =
    Boolean(selectedBatch) && view === "success";

  // UPDATE URL VIEW

  function updateView(
    { view = null, batch = null } = {},
    replace = false,
  ) {
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous);

        params.delete("view");
        params.delete("batch");

        if (view) {
          params.set("view", view);
        }

        if (batch) {
          params.set("batch", batch);
        }

        return params;
      },
      { replace },
    );
  }

  // CALCULATE SUMMARY STATISTICS

  const totalDebited = batches.reduce(
    (total, batch) => total + batch.totalDebit,
    0,
  );

  const totalPayments = batches.reduce(
    (total, batch) => total + batch.paymentCount,
    0,
  );

  const completedBatches = batches.filter(
    (batch) => batch.status === "completed",
  ).length;

  const summaryCards = [
    {
      label: "Total Amount Debited",
      value: totalDebited,
      icon: Wallet,
      isCurrency: true,
    },
    {
      label: "Total Payments",
      value: totalPayments,
      icon: UsersRound,
    },
    {
      label: "Completed Batches",
      value: completedBatches,
      icon: CheckCircle2,
    },
  ];

  // OPEN BATCH CREATION

  function handleCreateBatch() {
    if (isRestricted) return;

    updateView({
      view: "create",
    });
  }

  // CANCEL BATCH CREATION

  function handleCancelBatch() {
    updateView({}, true);
  }

  // HANDLE SUCCESSFUL BULK PAYMENT

  function handleBatchSuccess(batch) {
    updateView(
      {
        view: "success",
        batch: batch.id,
      },
      true,
    );
  }

  // VIEW EXISTING PAYMENT BATCH

  function handleViewBatch(batch) {
    updateView({
      batch: batch.id,
    });
  }

  // CLOSE BATCH DETAILS

  function handleCloseDetails() {
    updateView({}, true);
  }

  return (
    <main className="bulk-payments-page">
      <DashboardHeader
        title="Bulk Payments"
        description="Pay multiple recipients and manage your payment batches."
      />

      <div className="bulk-payments-content">
        {/* ACCOUNT RESTRICTION */}

        {isRestricted && (
          <p
            className="feedback-message feedback-error"
            role="alert"
          >
            Your account is {account.status}. New payments
            are currently unavailable.
          </p>
        )}

        {/* INVALID BATCH REFERENCE */}

        {batchId && !selectedBatch && !isCreatingBatch && (
          <p
            className="feedback-message feedback-error"
            role="alert"
          >
            Payment batch not found.
          </p>
        )}

        {/* CREATE PAYMENT BATCH */}

        {isCreatingBatch ? (
          <CreateBulkPayment
            account={account}
            onCancel={handleCancelBatch}
            onSuccess={handleBatchSuccess}
          />
        ) : selectedBatch ? (
          /* PAYMENT BATCH DETAILS */

          <BulkPaymentDetails
            key={selectedBatch.id}
            batch={selectedBatch}
            isNewBatch={isNewBatch}
            onClose={handleCloseDetails}
          />
        ) : (
          <>
            {/* SUMMARY CARDS */}

            <section
              className="bulk-payments-summary"
              aria-label="Bulk payment summary"
            >
              {summaryCards.map(
                ({
                  label,
                  value,
                  icon: Icon,
                  isCurrency,
                }) => (
                  <article
                    className="bulk-summary-card"
                    key={label}
                  >
                    <span className="bulk-summary-icon">
                      <Icon
                        size={22}
                        aria-hidden="true"
                      />
                    </span>

                    <div className="bulk-summary-details">
                      <span className="bulk-summary-label">
                        {label}
                      </span>

                      <strong className="bulk-summary-value">
                        {isCurrency ? (
                          <BulkCurrencyAmount
                            amount={value}
                          />
                        ) : (
                          value
                        )}
                      </strong>
                    </div>
                  </article>
                ),
              )}
            </section>

            {/* PAYMENT HISTORY */}

            <section className="bulk-payments-history">
              <div className="bulk-history-header">
                <div className="bulk-history-heading">
                  <h2 className="section-title">
                    Payment History
                  </h2>

                  <p className="bulk-history-description">
                    View and manage your previous payment batches.
                  </p>
                </div>

                <button
                  className="btn btn-primary bulk-create-button"
                  type="button"
                  disabled={isRestricted}
                  onClick={handleCreateBatch}
                >
                  <Plus size={18} aria-hidden="true" />
                  <span>New Batch</span>
                </button>
              </div>

              {/* EMPTY STATE */}

              {batches.length === 0 ? (
                <div className="bulk-payments-empty">
                  <span className="bulk-empty-icon">
                    <UsersRound
                      size={32}
                      aria-hidden="true"
                    />
                  </span>

                  <h3 className="bulk-empty-title">
                    No payment batches yet
                  </h3>

                  <p className="bulk-empty-description">
                    Create your first batch to pay multiple
                    recipients at once.
                  </p>

                  <button
                    className="btn btn-primary bulk-empty-button"
                    type="button"
                    disabled={isRestricted}
                    onClick={handleCreateBatch}
                  >
                    <Plus size={18} aria-hidden="true" />
                    Create Payment Batch
                  </button>
                </div>
              ) : (
                /* PAYMENT HISTORY TABLE */

                <div className="bulk-table-wrapper">
                  <table className="bulk-payments-table">
                    <thead>
                      <tr>
                        <th>Batch Reference</th>
                        <th>Date</th>
                        <th>Payments</th>
                        <th>Total Debited</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {batches.map((batch) => (
                        <tr
                          className="bulk-payment-row"
                          key={batch.id}
                        >
                          <td className="bulk-batch-reference">
                            BP-{batch.id.slice(0, 8).toUpperCase()}
                          </td>

                          <td>{formatDate(batch.date)}</td>

                          <td>{batch.paymentCount}</td>

                          <td className="bulk-payment-amount">
                            <BulkCurrencyAmount
                              amount={batch.totalDebit}
                            />
                          </td>

                          <td>
                            <span
                              className={`bulk-status bulk-status-${batch.status}`}
                            >
                              {batch.status}
                            </span>
                          </td>

                          <td>
                            <button
                              className="bulk-view-button"
                              type="button"
                              onClick={() => handleViewBatch(batch)}
                              aria-label={`View batch ${batch.id}`}
                            >
                              <ChevronRight
                                size={20}
                                aria-hidden="true"
                              />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}

export default BulkPaymentsPage;