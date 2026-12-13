import { useState, useRef } from "react";
import {
  FileText,
  Download,
  CalendarDays,
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  Receipt,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useAccounts } from "../context/AccountsContext";

import { generateStatement } from "../utils/statementUtils";
import { downloadStatementPdf } from "../utils/statementPdf";

import {
  formatCurrency,
  formatDate,
  transactionLabels,
} from "../utils/transactionUtils";

import { delay } from "../utils/delay";

import DashboardHeader from "./DashboardHeader";
import Loader from "./Loader";
import Toast from "./Toast";

// GET TODAY'S DATE

function getToday() {
  return new Date().toLocaleDateString("en-CA", {
    timeZone: "Africa/Lagos",
  });
}

// GET FIRST DAY OF CURRENT MONTH

function getMonthStart() {
  return `${getToday().slice(0, 7)}-01`;
}

// FORMAT STATEMENT PERIOD

function formatPeriodDate(date) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString(
    "en-NG",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Africa/Lagos",
    },
  );
}

// STATEMENT SUMMARY CARD

function StatementSummaryCard({ label, amount, icon: Icon }) {
  return (
    <div className="statement-summary-card">
      <div className="statement-summary-card-header">
        <span className="statement-summary-label">
          {label}
        </span>

        <Icon
          className="statement-summary-icon"
          size={20}
        />
      </div>

      <h3 className="statement-summary-amount">
        {formatCurrency(amount)}
      </h3>
    </div>
  );
}

// STATEMENT PREVIEW

function StatementPreview({ statement }) {
  const summaryCards = [
    {
      label: "Opening balance",
      amount: statement.openingBalance,
      icon: Wallet,
    },
    {
      label: "Total credits",
      amount: statement.totalCredits,
      icon: ArrowDownLeft,
    },
    {
      label: "Total debits",
      amount: statement.totalDebits,
      icon: ArrowUpRight,
    },
    {
      label: "Closing balance",
      amount: statement.closingBalance,
      icon: Wallet,
    },
  ];

  return (
    <div className="statement-preview">
      <div className="statement-summary-grid">
        {summaryCards.map((card) => (
          <StatementSummaryCard
            key={card.label}
            {...card}
          />
        ))}
      </div>

      <section className="statement-document">
        <header className="statement-document-header">
          <div className="statement-document-heading">
            <h2 className="statement-document-title">
              Account statement
            </h2>

            <p className="statement-document-period">
              {formatPeriodDate(statement.startDate)}
              {" — "}
              {formatPeriodDate(statement.endDate)}
            </p>
          </div>

          <FileText
            className="statement-document-icon"
            size={28}
          />
        </header>

        {/* ACCOUNT INFORMATION */}

        <div className="statement-account-details">
          <div className="statement-account-detail">
            <span className="statement-detail-label">
              Account name
            </span>

            <span className="statement-detail-value">
              {statement.accountName}
            </span>
          </div>

          <div className="statement-account-detail">
            <span className="statement-detail-label">
              Account number
            </span>

            <span className="statement-detail-value">
              {statement.accountNumber}
            </span>
          </div>

          <div className="statement-account-detail">
            <span className="statement-detail-label">
              Account type
            </span>

            <span className="statement-detail-value">
              {statement.accountType === "business"
                ? "Business account"
                : "Personal account"}
            </span>
          </div>

          <div className="statement-account-detail">
            <span className="statement-detail-label">
              Currency
            </span>

            <span className="statement-detail-value">
              Nigerian Naira (NGN)
            </span>
          </div>
        </div>

        {/* TRANSACTION INFORMATION */}

        <div className="statement-transaction-heading">
          <h3 className="statement-transaction-title">
            Transaction records
          </h3>

          <span className="statement-transaction-count">
            {statement.transactionCount}{" "}
            {statement.transactionCount === 1
              ? "transaction"
              : "transactions"}
          </span>
        </div>

        <div className="table-wrapper statement-table-wrapper">
          <table className="statement-table">
            <thead className="statement-table-header">
              <tr className="table-row">
                <th className="table-heading">Date</th>
                <th className="table-heading">Description</th>
                <th className="table-heading">Credit</th>
                <th className="table-heading">Debit</th>
                <th className="table-heading">Fee</th>
                <th className="table-heading">Balance</th>
              </tr>
            </thead>

            <tbody className="statement-table-body">
              <tr className="statement-opening-row">
                <td className="table-cell">
                  {formatPeriodDate(statement.startDate)}
                </td>

                <td className="table-cell">
                  Opening balance
                </td>

                <td className="table-cell">—</td>
                <td className="table-cell">—</td>
                <td className="table-cell">—</td>

                <td className="table-cell statement-running-balance">
                  {formatCurrency(statement.openingBalance)}
                </td>
              </tr>

              {statement.transactions.map((transaction) => (
                <tr
                  className="table-row statement-transaction-row"
                  key={transaction.id}
                >
                  <td className="table-cell statement-transaction-date">
                    {formatDate(transaction.date)}
                  </td>

                  <td className="table-cell">
                    <div className="statement-transaction-description">
                      <span className="statement-transaction-name">
                        {transactionLabels[
                          transaction.transactionType
                        ] || transaction.type}
                      </span>

                      {(transaction.recipientName ||
                        transaction.recipient) && (
                        <span className="statement-transaction-party">
                          To:{" "}
                          {transaction.recipientName ||
                            transaction.recipient}
                        </span>
                      )}

                      {(transaction.senderName ||
                        transaction.sender) && (
                        <span className="statement-transaction-party">
                          From:{" "}
                          {transaction.senderName ||
                            transaction.sender}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="table-cell statement-credit">
                    {transaction.credit > 0
                      ? formatCurrency(transaction.credit)
                      : "—"}
                  </td>

                  <td className="table-cell statement-debit">
                    {transaction.debit > 0
                      ? formatCurrency(transaction.debit)
                      : "—"}
                  </td>

                  <td className="table-cell statement-fee">
                    {transaction.fee > 0
                      ? formatCurrency(transaction.fee)
                      : "—"}
                  </td>

                  <td className="table-cell statement-running-balance">
                    {formatCurrency(
                      transaction.runningBalance,
                    )}
                  </td>
                </tr>
              ))}

              {statement.transactions.length === 0 && (
                <tr className="statement-empty-row">
                  <td
                    className="table-cell statement-empty-cell"
                    colSpan={6}
                  >
                    No transactions within this period.
                  </td>
                </tr>
              )}

              <tr className="statement-closing-row">
                <td className="table-cell">
                  {formatPeriodDate(statement.endDate)}
                </td>

                <td className="table-cell">
                  Closing balance
                </td>

                <td className="table-cell">—</td>
                <td className="table-cell">—</td>
                <td className="table-cell">—</td>

                <td className="table-cell statement-running-balance">
                  {formatCurrency(statement.closingBalance)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* STATEMENT TOTALS */}

        <div className="statement-totals">
          <div className="statement-total-item">
            <span className="statement-total-label">
              Total credits
            </span>

            <span className="statement-total-value text-success">
              {formatCurrency(statement.totalCredits)}
            </span>
          </div>

          <div className="statement-total-item">
            <span className="statement-total-label">
              Total debits
            </span>

            <span className="statement-total-value text-error">
              {formatCurrency(statement.totalDebits)}
            </span>
          </div>

          <div className="statement-total-item">
            <span className="statement-total-label">
              Total transaction fees
            </span>

            <span className="statement-total-value">
              {formatCurrency(statement.totalFees)}
            </span>
          </div>

          <div className="statement-total-item statement-net-total">
            <span className="statement-total-label">
              Closing balance
            </span>

            <span className="statement-total-value">
              {formatCurrency(statement.closingBalance)}
            </span>
          </div>
        </div>

        <footer className="statement-document-footer">
          <p className="statement-generated-date">
            Generated on {formatDate(statement.generatedAt)}
          </p>

          <p className="statement-document-notice">
            This statement was generated electronically by
            Ledgr for demonstration purposes.
          </p>
        </footer>
      </section>
    </div>
  );
}

// STATEMENTS PAGE

function StatementsPage() {
  const { user } = useAuth();
  const { getAccount } = useAccounts();

  const [startDate, setStartDate] = useState(getMonthStart);
  const [endDate, setEndDate] = useState(getToday);
  const [statement, setStatement] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const generationLock = useRef(false);
  const downloadLock = useRef(false);

  const account = getAccount(user?.accountNumber);

  const today = getToday();

  const isValidDateRange =
    startDate &&
    endDate &&
    startDate <= endDate &&
    endDate <= today;

  const hasDateChanges =
    statement &&
    (statement.startDate !== startDate ||
      statement.endDate !== endDate);

  const canDownload =
    statement &&
    isValidDateRange &&
    !hasDateChanges &&
    !isGenerating &&
    !isDownloading;

  // GENERATE STATEMENT

  async function handleGenerateStatement(event) {
    event.preventDefault();

    if (
      generationLock.current ||
      downloadLock.current ||
      !isValidDateRange ||
      !account
    ) {
      return;
    }

    generationLock.current = true;
    setIsGenerating(true);
    setMessage("");

    try {
      await delay(800);

      const result = generateStatement(
        account,
        startDate,
        endDate,
      );

      if (!result.success) {
        setMessage(result.message);
        setMessageType("error");
        return;
      }

      setStatement(result.statement);
    } catch {
      setMessage(
        "Unable to generate statement. Please try again.",
      );
      setMessageType("error");
    } finally {
      generationLock.current = false;
      setIsGenerating(false);
    }
  }

  // DOWNLOAD STATEMENT PDF

  async function handleDownloadStatement() {
    if (
      downloadLock.current ||
      generationLock.current ||
      !canDownload
    ) {
      return;
    }

    downloadLock.current = true;
    setIsDownloading(true);
    setMessage("");

    try {
      await delay(500);

      downloadStatementPdf(statement);

      setMessage("Statement PDF generated. Download started.");
      setMessageType("success");
    } catch {
      setMessage(
        "Unable to download statement. Please try again.",
      );
      setMessageType("error");
    } finally {
      downloadLock.current = false;
      setIsDownloading(false);
    }
  }

  if (!account) {
    return (
      <main className="statements-page">
        <DashboardHeader title="Statements" />

        <p className="statements-unavailable">
          Unable to retrieve your account.
        </p>
      </main>
    );
  }

  return (
    <main className="statements-page">
      <DashboardHeader title="Statements" />

      <div className="statements-page-heading">
        <div className="statements-page-intro">
          <h2 className="statements-page-title">
            Account statements
          </h2>

          <p className="statements-page-description">
            Generate and download statements for your
            preferred date range.
          </p>
        </div>

        <button
          className="btn statement-download-button"
          type="button"
          disabled={!canDownload}
          aria-busy={isDownloading}
          onClick={handleDownloadStatement}
          title={
            !statement
              ? "Generate a statement first"
              : hasDateChanges
                ? "Generate an updated statement first"
                : "Download account statement"
          }
        >
          {isDownloading ? (
            <Loader size={18} />
          ) : (
            <Download
              className="statement-download-icon"
              size={18}
            />
          )}

          <span className="statement-download-label">
            {isDownloading
              ? "Downloading..."
              : "Download PDF"}
          </span>
        </button>
      </div>

      {/* STATEMENT DATE FILTER */}

      <section className="statement-filter-card">
        <div className="statement-filter-heading">
          <CalendarDays
            className="statement-filter-icon"
            size={24}
          />

          <div className="statement-filter-intro">
            <h3 className="statement-filter-title">
              Statement period
            </h3>

            <p className="statement-filter-description">
              Choose the period you want to review.
            </p>
          </div>
        </div>

        <form
          className="statement-filter-form"
          onSubmit={handleGenerateStatement}
          aria-busy={isGenerating}
        >
          <div className="form-group statement-date-group">
            <label
              className="form-label statement-date-label"
              htmlFor="statement-start-date"
            >
              Start date
            </label>

            <input
              className="form-input statement-date-input"
              id="statement-start-date"
              type="date"
              value={startDate}
              max={endDate || today}
              disabled={isGenerating || isDownloading}
              required
              onChange={(event) =>
                setStartDate(event.target.value)
              }
            />
          </div>

          <div className="form-group statement-date-group">
            <label
              className="form-label statement-date-label"
              htmlFor="statement-end-date"
            >
              End date
            </label>

            <input
              className="form-input statement-date-input"
              id="statement-end-date"
              type="date"
              value={endDate}
              min={startDate}
              max={today}
              disabled={isGenerating || isDownloading}
              required
              onChange={(event) =>
                setEndDate(event.target.value)
              }
            />
          </div>

          <button
            className="btn statement-generate-button"
            type="submit"
            disabled={
              !isValidDateRange ||
              isGenerating ||
              isDownloading
            }
          >
            {isGenerating ? (
              <Loader
                size={18}
                text="Generating..."
              />
            ) : (
              <>
                <FileText
                  className="statement-generate-icon"
                  size={18}
                />

                <span className="statement-generate-label">
                  Generate statement
                </span>
              </>
            )}
          </button>
        </form>

        {!isValidDateRange && (
          <p
            className="statement-date-error text-error"
            role="alert"
          >
            Select a valid date range.
          </p>
        )}
      </section>

      {/* STATEMENT PREVIEW */}

      {hasDateChanges && (
        <p
          className="statement-update-notice"
          role="status"
        >
          Your selected dates have changed. Generate a new
          statement to update the preview.
        </p>
      )}

      <div
        className={`statement-results ${
          isGenerating ? "statement-results-loading" : ""
        }`}
        aria-busy={isGenerating}
        inert={isGenerating}
      >
        {statement ? (
          <StatementPreview statement={statement} />
        ) : (
          <section className="statement-empty-state">
            <Receipt
              className="statement-empty-icon"
              size={40}
            />

            <h3 className="statement-empty-title">
              No statement generated
            </h3>

            <p className="statement-empty-description">
              Select a date range and generate a statement
              to view your account activity and balances.
            </p>
          </section>
        )}
      </div>

      <Toast
        message={message}
        type={messageType}
        onClose={() => setMessage("")}
      />
    </main>
  );
}

export default StatementsPage;