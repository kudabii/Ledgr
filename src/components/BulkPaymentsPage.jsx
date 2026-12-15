import { useState } from "react";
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

function formatDate(date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  }).format(new Date(date));
}

function BulkPaymentsPage() {
  const { user } = useAuth();
  const { getAccount, getBulkPayments } = useAccounts();

  const [selectedBatch, setSelectedBatch] = useState(null);
  const [isCreatingBatch, setIsCreatingBatch] = useState(false);
  const [isNewBatch, setIsNewBatch] = useState(false);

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

  // CALCULATE SUMMARY STATISTICS

  const totalPaid = batches.reduce(
    (total, batch) => total + batch.totalAmount,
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
      label: "Total Amount Paid",
      value: formatCurrency(totalPaid),
      icon: Wallet,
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

    setSelectedBatch(null);
    setIsNewBatch(false);
    setIsCreatingBatch(true);
  }

  // CANCEL BATCH CREATION

  function handleCancelBatch() {
    setIsCreatingBatch(false);
  }

  // HANDLE SUCCESSFUL BULK PAYMENT

  function handleBatchSuccess(batch) {
    setIsCreatingBatch(false);
    setSelectedBatch(batch);
    setIsNewBatch(true);
  }

  // VIEW EXISTING PAYMENT BATCH

  function handleViewBatch(batch) {
    setIsCreatingBatch(false);
    setSelectedBatch(batch);
    setIsNewBatch(false);
  }

  // CLOSE BATCH DETAILS

  function handleCloseDetails() {
    setSelectedBatch(null);
    setIsNewBatch(false);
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
              {summaryCards.map(({ label, value, icon: Icon }) => (
                <article
                  className="bulk-summary-card"
                  key={label}
                >
                  <span className="bulk-summary-icon">
                    <Icon size={22} aria-hidden="true" />
                  </span>

                  <div className="bulk-summary-details">
                    <span className="bulk-summary-label">
                      {label}
                    </span>

                    <strong className="bulk-summary-value">
                      {value}
                    </strong>
                  </div>
                </article>
              ))}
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
                    <UsersRound size={32} aria-hidden="true" />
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
                        <th>Amount</th>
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
                            {formatCurrency(batch.totalAmount)}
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