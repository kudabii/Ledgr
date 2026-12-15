import { useState, useEffect, useRef } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";

import {
  ArrowLeft,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Copy,
  Check,
  Snowflake,
  ShieldAlert,
  Search,
  SearchX,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { useAccounts } from "../context/AccountsContext";
import useDebounce from "../hooks/useDebounce";

import {
  formatCurrency,
  formatDate,
  sortTransactions,
  transactionLabels,
} from "../utils/transactionUtils";

import { filterTransactionsByPeriod } from "../utils/adminUtils";

import DashboardHeader from "./DashboardHeader";
import CustomerActions from "./CustomerActions";
import AdminBalanceModal from "./AdminBalanceModal";
import Toast from "./Toast";
import Dropdown from "./Dropdown";
import DateRangeFilter from "./DateRangeFilter";
import Loader from "./Loader";

const TRANSACTIONS_PER_PAGE = 10;

const TRANSACTION_TYPE_OPTIONS = [
  { value: "all", label: "All transactions" },
  ...Object.entries(transactionLabels).map(([value, label]) => ({
    value,
    label,
  })),
];

const VALID_PERIODS = [
  "today",
  "yesterday",
  "7",
  "30",
  "this-month",
  "last-month",
  "all",
  "custom",
];

function AdminCustomerDetails() {
  const { accountNumber } = useParams();

  const { getAccount, updateAccountStatus } = useAccounts();

  const [operation, setOperation] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [copied, setCopied] = useState(false);

  // TRANSACTION URL FILTERS

  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search") || "";

  const typeParam = searchParams.get("type");

  const transactionType = TRANSACTION_TYPE_OPTIONS.some(
    (option) => option.value === typeParam,
  )
    ? typeParam
    : "all";

  const periodParam = searchParams.get("period");

  const period = VALID_PERIODS.includes(periodParam)
    ? periodParam
    : "all";

  const startDate =
    period === "custom"
      ? searchParams.get("startDate") || ""
      : "";

  const endDate =
    period === "custom"
      ? searchParams.get("endDate") || ""
      : "";

  const pageParam = Number(searchParams.get("page"));

  const currentPage =
    Number.isSafeInteger(pageParam) && pageParam > 0
      ? pageParam
      : 1;

  const copyTimer = useRef(null);

  const account = getAccount(accountNumber);

  // UPDATE URL FILTERS

  function updateFilters(updates, replace = false) {
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous);

        Object.entries(updates).forEach(([key, value]) => {
          if (
            value === "" ||
            value === null ||
            value === undefined ||
            (key === "type" && value === "all") ||
            (key === "period" && value === "all") ||
            (key === "page" && value === 1)
          ) {
            params.delete(key);
          } else {
            params.set(key, String(value));
          }
        });

        return params;
      },
      { replace },
    );
  }

  function setCurrentPage(page) {
    updateFilters({ page });
  }

  // DEBOUNCED SEARCH

  const debouncedSearch = useDebounce(search, 300);

  const isSearching = search !== debouncedSearch;

  const searchTerm = debouncedSearch.trim().toLowerCase();

  // CLEAN UP COPY TIMER

  useEffect(() => {
    return () => clearTimeout(copyTimer.current);
  }, []);

  // COPY ACCOUNT NUMBER

  async function copyAccountNumber() {
    try {
      await navigator.clipboard.writeText(account.accountNumber);

      setCopied(true);

      clearTimeout(copyTimer.current);

      copyTimer.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setMessage("Unable to copy account number.");
      setMessageType("error");
    }
  }

  // BALANCE MANAGEMENT

  function openBalanceModal(accountNumber, type) {
    setOperation(type);
  }

  function closeBalanceModal() {
    setOperation("");
  }

  function handleBalanceSuccess(successMessage) {
    setMessage(successMessage);
    setMessageType("success");
  }

  // ACCOUNT STATUS MANAGEMENT

  function handleStatusUpdate(accountNumber, status) {
    const result = updateAccountStatus(accountNumber, status);

    setMessage(result.message);
    setMessageType(result.success ? "success" : "error");
  }

  // RESET TRANSACTION FILTERS

  function resetFilters() {
    updateFilters({
      search: "",
      type: "all",
      period: "all",
      startDate: "",
      endDate: "",
      page: 1,
    });
  }

  // HANDLE INVALID ACCOUNT

  if (!account) {
    return (
      <main className="admin-customer-details-page">
        <DashboardHeader
          title="Customer not found"
          description="The requested customer account does not exist."
        />

        <Link
          to="/admin/dashboard/customers"
          className="back-to-customers"
        >
          <ArrowLeft
            size={16}
            className="back-to-customers-icon"
          />

          <span className="back-to-customers-label">
            Back to customers
          </span>
        </Link>
      </main>
    );
  }

  const isFrozen = account.status === "frozen";
  const isSuspended = account.status === "suspended";
  const isRestricted = isFrozen || isSuspended;

  // GET CUSTOMER TRANSACTIONS

  const transactions = sortTransactions(
    account.transactions || [],
  );

  // VALIDATE CUSTOM DATE RANGE

  const isIncompleteRange =
    period === "custom" &&
    (!startDate || !endDate || startDate > endDate);

  // FILTER TRANSACTIONS BY DATE

  const dateFilteredTransactions = isIncompleteRange
    ? []
    : filterTransactionsByPeriod(
        transactions,
        period,
        startDate,
        endDate,
      );

  // FILTER TRANSACTIONS BY SEARCH AND TYPE

  const filteredTransactions = dateFilteredTransactions.filter(
    (transaction) => {
      const label =
        transactionLabels[transaction.transactionType] ||
        transaction.transactionType;

      const searchableValues = [
        transaction.id,
        label,
        transaction.type,
        transaction.amount,
        formatCurrency(transaction.amount),
        transaction.senderName,
        transaction.recipientName,
        transaction.senderAccountNumber,
        transaction.recipientAccountNumber,
      ];

      const matchesSearch = searchableValues.some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(searchTerm),
      );

      const matchesType =
        transactionType === "all" ||
        transaction.transactionType === transactionType;

      return matchesSearch && matchesType;
    },
  );

  const hasFilters =
    search !== "" ||
    transactionType !== "all" ||
    period !== "all";

  // PAGINATION

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredTransactions.length / TRANSACTIONS_PER_PAGE,
    ),
  );

  const activePage = Math.min(currentPage, totalPages);

  const startIndex =
    (activePage - 1) * TRANSACTIONS_PER_PAGE;

  const paginatedTransactions = filteredTransactions.slice(
    startIndex,
    startIndex + TRANSACTIONS_PER_PAGE,
  );

  // CALCULATE ALL-TIME TRANSACTION TOTALS

  const totalDeposits = transactions
    .filter(
      (transaction) =>
        transaction.transactionType === "deposit",
    )
    .reduce(
      (total, transaction) =>
        total + Number(transaction.amount),
      0,
    );

  const totalWithdrawals = transactions
    .filter(
      (transaction) =>
        transaction.transactionType === "withdraw",
    )
    .reduce(
      (total, transaction) =>
        total + Number(transaction.amount),
      0,
    );

  const totalTransfers = transactions
    .filter(
      (transaction) =>
        ["internal-transfer", "external-transfer"].includes(
          transaction.transactionType,
        ) && transaction.type === "debit",
    )
    .reduce(
      (total, transaction) =>
        total + Number(transaction.amount),
      0,
    );

  // ACCOUNT SUMMARY

  const summaryCards = [
    {
      id: "balance",
      label: "Available Balance",
      value: account.balance,
      icon: Wallet,
    },
    {
      id: "deposits",
      label: "Total Deposits",
      value: totalDeposits,
      icon: ArrowDownLeft,
    },
    {
      id: "withdrawals",
      label: "Total Withdrawals",
      value: totalWithdrawals,
      icon: ArrowUpRight,
    },
    {
      id: "transfers",
      label: "Outgoing Transfers",
      value: totalTransfers,
      icon: ArrowLeftRight,
    },
  ];

  return (
    <main className="admin-customer-details-page">
      <DashboardHeader
        title="Customer Details"
        description="View and manage customer account information."
      />

      <Link
        to="/admin/dashboard/customers"
        className="back-to-customers"
      >
        <ArrowLeft
          size={16}
          className="back-to-customers-icon"
        />

        <span className="back-to-customers-label">
          Back to customers
        </span>
      </Link>

      {/* CUSTOMER PROFILE */}

      <section className="customer-profile-card">
        <div className="customer-profile-header">
          <div className="customer-profile-identity">
            <div
              className="customer-profile-avatar"
              aria-hidden="true"
            >
              {account.name
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((name) => name.charAt(0))
                .join("")
                .toUpperCase()}
            </div>

            <div className="customer-profile-heading">
              <h2 className="customer-profile-name">
                {account.name}
              </h2>

              <div className="customer-profile-account-details">
                <span className="customer-profile-number">
                  {account.accountNumber}
                </span>

                <button
                  type="button"
                  className={`customer-profile-copy ${
                    copied ? "customer-profile-copied" : ""
                  }`}
                  onClick={copyAccountNumber}
                  aria-label="Copy account number"
                  title={
                    copied
                      ? "Account number copied"
                      : "Copy account number"
                  }
                >
                  {copied ? (
                    <Check
                      size={15}
                      className="customer-copy-icon"
                    />
                  ) : (
                    <Copy
                      size={15}
                      className="customer-copy-icon"
                    />
                  )}
                </button>

                <span
                  className="customer-copy-feedback"
                  role="status"
                >
                  {copied ? "Copied" : ""}
                </span>
              </div>
            </div>
          </div>

          {/* ACCOUNT MANAGEMENT ACTIONS */}

          <div className="customer-profile-actions">
            <button
              type="button"
              className="btn customer-profile-credit"
              onClick={() =>
                openBalanceModal(
                  account.accountNumber,
                  "credit",
                )
              }
            >
              <ArrowDownLeft
                size={16}
                className="customer-profile-action-icon"
              />

              <span className="customer-profile-action-label">
                Credit account
              </span>
            </button>

            <button
              type="button"
              className="btn customer-profile-debit"
              onClick={() =>
                openBalanceModal(
                  account.accountNumber,
                  "debit",
                )
              }
            >
              <ArrowUpRight
                size={16}
                className="customer-profile-action-icon"
              />

              <span className="customer-profile-action-label">
                Debit account
              </span>
            </button>

            <CustomerActions
              account={account}
              onBalanceUpdate={openBalanceModal}
              onStatusUpdate={handleStatusUpdate}
              isDetailsPage={true}
            />
          </div>
        </div>

        {/* ACCOUNT INFORMATION */}

        <div className="customer-profile-information">
          <div className="customer-profile-field">
            <span className="customer-profile-label">
              Account type
            </span>

            <span className="customer-profile-value account-type">
              {account.type}
            </span>
          </div>

          <div className="customer-profile-field">
            <span className="customer-profile-label">
              Account status
            </span>

            <span
              className={`account-status status-${account.status}`}
            >
              {account.status}
            </span>
          </div>

          <div className="customer-profile-field">
            <span className="customer-profile-label">
              Total transactions
            </span>

            <span className="customer-profile-value">
              {transactions.length.toLocaleString()}
            </span>
          </div>
        </div>

        {/* ACCOUNT RESTRICTION NOTICE */}

        {isRestricted && (
          <div
            className={`customer-restriction-notice restriction-${account.status}`}
            role="status"
          >
            {isFrozen ? (
              <Snowflake
                size={20}
                className="customer-restriction-icon"
              />
            ) : (
              <ShieldAlert
                size={20}
                className="customer-restriction-icon"
              />
            )}

            <div className="customer-restriction-content">
              <h3 className="customer-restriction-title">
                {isFrozen
                  ? "This account is frozen"
                  : "This account is suspended"}
              </h3>

              <p className="customer-restriction-description">
                {isFrozen
                  ? "The customer can log in but cannot perform transactions until the account is unfrozen."
                  : "The customer cannot log in or perform transactions until the account is reactivated."}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* FINANCIAL SUMMARY */}

      <section
        className="customer-details-summary"
        aria-label="Customer financial summary"
      >
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              key={card.id}
              className={`customer-details-summary-card customer-summary-${card.id}`}
            >
              <div className="customer-summary-header">
                <span className="customer-summary-label">
                  {card.label}
                </span>

                <Icon
                  size={20}
                  className="customer-summary-icon"
                  aria-hidden="true"
                />
              </div>

              <h3 className="customer-summary-value">
                {formatCurrency(card.value)}
              </h3>
            </article>
          );
        })}
      </section>

      {/* TRANSACTION HISTORY */}

      <section className="customer-details-transactions">
        <div className="customer-details-transactions-header">
          <div className="customer-details-transactions-heading">
            <h2 className="section-title">
              Transaction History
            </h2>

            <p className="section-description">
              View all transactions associated with this account.
            </p>
          </div>

          <span
            className="customer-details-transaction-count"
            aria-live="polite"
          >
            {isIncompleteRange
              ? "Select a date range"
              : `${filteredTransactions.length.toLocaleString()} ${
                  filteredTransactions.length === 1
                    ? "transaction"
                    : "transactions"
                }`}
          </span>
        </div>

        {/* TRANSACTION FILTERS */}

        <div className="customer-details-filters">
          <div className="customer-details-search-wrapper">
            {isSearching ? (
              <Loader
                size={18}
                className="customer-details-search-icon search-loader"
              />
            ) : (
              <Search
                size={18}
                className="customer-details-search-icon"
                aria-hidden="true"
              />
            )}

            <input
              type="search"
              className="form-input customer-details-search-input"
              placeholder="Search reference, type or amount"
              aria-label="Search customer transactions"
              value={search}
              onChange={(event) => {
                updateFilters(
                  {
                    search: event.target.value,
                    page: 1,
                  },
                  true,
                );
              }}
            />
          </div>

          <Dropdown
            options={TRANSACTION_TYPE_OPTIONS}
            value={transactionType}
            className="customer-details-type-filter"
            ariaLabel="Filter by transaction type"
            onChange={(value) => {
              updateFilters({
                type: value,
                page: 1,
              });
            }}
          />

          <div className="customer-details-date-filter">
            <DateRangeFilter
              period={period}
              startDate={startDate}
              endDate={endDate}
              onPeriodChange={(value) => {
                updateFilters({
                  period: value,
                  startDate: "",
                  endDate: "",
                  page: 1,
                });
              }}
              onStartDateChange={(value) => {
                updateFilters({
                  startDate: value,
                  page: 1,
                });
              }}
              onEndDateChange={(value) => {
                updateFilters({
                  endDate: value,
                  page: 1,
                });
              }}
            />
          </div>

          <button
            type="button"
            className="btn customer-details-reset-filters"
            onClick={resetFilters}
            disabled={!hasFilters}
          >
            Reset
          </button>
        </div>

        {/* TRANSACTION RESULTS */}

        <div
          className={`customer-details-results ${
            isSearching ? "results-loading" : ""
          }`}
          aria-busy={isSearching}
          inert={isSearching}
        >
          <div className="table-wrapper">
            <table className="transaction-table customer-details-table">
              <thead className="customer-details-table-header">
                <tr className="table-row">
                  <th className="table-heading">Reference</th>
                  <th className="table-heading">Date</th>
                  <th className="table-heading">Transaction</th>
                  <th className="table-heading">Direction</th>
                  <th className="table-heading">Amount</th>
                  <th className="table-heading">Fee</th>
                  <th className="table-heading">Status</th>
                </tr>
              </thead>

              <tbody className="customer-details-table-body">
                {paginatedTransactions.length === 0 ? (
                  <tr className="table-row">
                    <td
                      colSpan={7}
                      className="customer-empty-state"
                    >
                      <div className="customer-details-empty">
                        <div className="customer-details-empty-icon">
                          {hasFilters ? (
                            <SearchX size={24} aria-hidden="true" />
                          ) : (
                            <ArrowLeftRight
                              size={24}
                              aria-hidden="true"
                            />
                          )}
                        </div>

                        <h3 className="customer-details-empty-title">
                          {isIncompleteRange
                            ? "Select a valid date range"
                            : hasFilters
                              ? "No matching transactions"
                              : "No transactions yet"}
                        </h3>

                        <p className="customer-details-empty-description">
                          {isIncompleteRange
                            ? "Choose a valid start and end date to view transactions."
                            : hasFilters
                              ? "Try adjusting your search or filters."
                              : "Transactions will appear here when this account has financial activity."}
                        </p>

                        {hasFilters && (
                          <button
                            type="button"
                            className="btn customer-details-clear-filters"
                            onClick={resetFilters}
                          >
                            Clear filters
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedTransactions.map((transaction) => (
                    <tr
                      key={transaction.id}
                      className="table-row"
                    >
                      <td className="table-cell customer-details-reference">
                        {String(transaction.id)
                          .slice(0, 8)
                          .toUpperCase()}
                      </td>

                      <td className="table-cell customer-details-date">
                        {formatDate(transaction.date)}
                      </td>

                      <td className="table-cell customer-details-transaction-type">
                        {transactionLabels[
                          transaction.transactionType
                        ] || transaction.transactionType}
                      </td>

                      <td className="table-cell customer-details-direction">
                        {transaction.type === "credit"
                          ? "Credit"
                          : "Debit"}
                      </td>

                      <td
                        className={`table-cell customer-details-amount transaction-amount amount-${transaction.type}`}
                      >
                        {transaction.type === "credit"
                          ? "+"
                          : "-"}
                        {formatCurrency(transaction.amount)}
                      </td>

                      <td className="table-cell customer-details-fee">
                        {formatCurrency(transaction.fee || 0)}
                      </td>

                      <td className="table-cell">
                        <span className="transaction-status status-successful">
                          Successful
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* PAGINATION */}

        {filteredTransactions.length > 0 && (
          <div className="customer-pagination customer-details-pagination">
            <p className="customer-pagination-info">
              Showing {startIndex + 1}–
              {Math.min(
                startIndex + TRANSACTIONS_PER_PAGE,
                filteredTransactions.length,
              )}{" "}
              of {filteredTransactions.length} transactions
            </p>

            <div className="customer-pagination-controls">
              <button
                type="button"
                className="btn pagination-button"
                disabled={activePage === 1 || isSearching}
                onClick={() =>
                  setCurrentPage(activePage - 1)
                }
              >
                <ChevronLeft
                  size={16}
                  className="pagination-icon"
                />

                Previous
              </button>

              <span className="customer-page-number">
                Page {activePage} of {totalPages}
              </span>

              <button
                type="button"
                className="btn pagination-button"
                disabled={
                  activePage === totalPages || isSearching
                }
                onClick={() =>
                  setCurrentPage(activePage + 1)
                }
              >
                Next

                <ChevronRight
                  size={16}
                  className="pagination-icon"
                />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* BALANCE MODAL */}

      {operation && (
        <AdminBalanceModal
          account={account}
          operation={operation}
          onClose={closeBalanceModal}
          onSuccess={handleBalanceSuccess}
        />
      )}

      {/* TOAST NOTIFICATION */}

      {message && (
        <Toast
          message={message}
          type={messageType}
          onClose={() => setMessage("")}
        />
      )}
    </main>
  );
}

export default AdminCustomerDetails;