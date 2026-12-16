import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ReceiptText,
  Eye,
  X,
} from "lucide-react";

import { useAccounts } from "../context/AccountsContext";
import useDebounce from "../hooks/useDebounce";

import {
  getUniqueTransactions,
  filterTransactionsByPeriod,
} from "../utils/adminUtils";

import {
  formatCurrency,
  formatDate,
  sortTransactions,
  transactionLabels,
} from "../utils/transactionUtils";

import DashboardHeader from "./DashboardHeader";
import Dropdown from "./Dropdown";
import DateRangeFilter from "./DateRangeFilter";
import Loader from "./Loader";

import "./AdminTransactions.css";

const TRANSACTIONS_PER_PAGE = 10;

const TRANSACTION_TYPE_OPTIONS = [
  { value: "all", label: "All transactions" },
  { value: "credit", label: "Credits" },
  { value: "debit", label: "Debits" },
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

// CHECK IF TRANSACTION IS AN ADMIN ADJUSTMENT

function isAdminAdjustment(transaction) {
  return (
    transaction.transactionType === "admin-credit" ||
    transaction.transactionType === "admin-debit"
  );
}

// TRANSACTION DETAILS

function AdminTransactionDetails({ transaction, onClose }) {
  const isAdjustment = isAdminAdjustment(transaction);

  const reason = transaction.reason || transaction.narration;

  const performedBy = transaction.performedBy;

  return (
    <section
      className="admin-transaction-details"
      aria-labelledby="admin-transaction-details-title"
    >
      <div className="admin-transaction-details-header">
        <div className="admin-transaction-details-heading">
          <h2
            id="admin-transaction-details-title"
            className="admin-transaction-details-title"
          >
            Transaction Details
          </h2>

          <p className="admin-transaction-details-description">
            Review the information associated with this transaction.
          </p>
        </div>

        <button
          type="button"
          className="admin-transaction-details-close"
          aria-label="Close transaction details"
          onClick={onClose}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <dl className="admin-transaction-details-grid">
        <div className="admin-transaction-detail-item">
          <dt>Transaction reference</dt>
          <dd className="admin-transaction-full-reference">
            {transaction.id}
          </dd>
        </div>

        <div className="admin-transaction-detail-item">
          <dt>Customer</dt>
          <dd>{transaction.customerName || "Not available"}</dd>
        </div>

        <div className="admin-transaction-detail-item">
          <dt>Account number</dt>
          <dd>
            {transaction.customerAccountNumber || "Not available"}
          </dd>
        </div>

        <div className="admin-transaction-detail-item">
          <dt>Transaction type</dt>
          <dd>
            {transactionLabels[transaction.transactionType] ||
              transaction.transactionType}
          </dd>
        </div>

        <div className="admin-transaction-detail-item">
          <dt>Direction</dt>

          <dd
            className={`admin-transaction-direction admin-transaction-direction-${transaction.type}`}
          >
            {transaction.type === "credit" ? "Credit" : "Debit"}
          </dd>
        </div>

        <div className="admin-transaction-detail-item">
          <dt>Amount</dt>
          <dd>{formatCurrency(transaction.amount)}</dd>
        </div>

        <div className="admin-transaction-detail-item">
          <dt>Transaction fee</dt>
          <dd>{formatCurrency(transaction.fee || 0)}</dd>
        </div>

        <div className="admin-transaction-detail-item">
          <dt>Total</dt>
          <dd>
            {formatCurrency(
              transaction.total ??
                (transaction.type === "credit"
                  ? transaction.amount - (transaction.fee || 0)
                  : transaction.amount + (transaction.fee || 0)),
            )}
          </dd>
        </div>

        <div className="admin-transaction-detail-item">
          <dt>Date</dt>
          <dd>{formatDate(transaction.date)}</dd>
        </div>

        <div className="admin-transaction-detail-item">
          <dt>Status</dt>

          <dd>
            <span className="admin-transaction-status">
              Successful
            </span>
          </dd>
        </div>

        {isAdjustment && (
          <>
            <div className="admin-transaction-detail-item">
              <dt>Performed by</dt>
              <dd>
                {performedBy?.name || "Not recorded"}
              </dd>
            </div>

            <div className="admin-transaction-detail-item">
              <dt>Administrator role</dt>
              <dd>
                {performedBy?.role === "checker"
                  ? "Senior Administrator"
                  : performedBy?.role === "maker"
                    ? "Administrator"
                    : "Not recorded"}
              </dd>
            </div>
          </>
        )}
      </dl>

      {isAdjustment ? (
        <div className="admin-transaction-reason-section">
          <h3 className="admin-transaction-reason-title">
            {transaction.type === "credit"
              ? "Reason for credit"
              : "Reason for debit"}
          </h3>

          <p
            className={`admin-transaction-reason-text ${
              !reason ? "admin-transaction-reason-unavailable" : ""
            }`}
          >
            {reason ||
              "No reason was recorded for this transaction."}
          </p>
        </div>
      ) : (
        transaction.narration && (
          <div className="admin-transaction-reason-section">
            <h3 className="admin-transaction-reason-title">
              Transaction narration
            </h3>

            <p className="admin-transaction-reason-text">
              {transaction.narration}
            </p>
          </div>
        )
      )}
    </section>
  );
}

function AdminTransactions() {
  const { accounts } = useAccounts();

  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedTransactionId, setSelectedTransactionId] =
    useState(null);

  // URL FILTERS

  const search = searchParams.get("search") || "";

  const typeParam = searchParams.get("type");

  const transactionType = TRANSACTION_TYPE_OPTIONS.some(
    (option) => option.value === typeParam,
  )
    ? typeParam
    : "all";

  const periodParam = searchParams.get("period");

  const dateFilter = VALID_PERIODS.includes(periodParam)
    ? periodParam
    : "all";

  const startDate = searchParams.get("startDate") || "";
  const endDate = searchParams.get("endDate") || "";

  const pageParam = Number(searchParams.get("page"));

  const currentPage =
    Number.isSafeInteger(pageParam) && pageParam > 0
      ? pageParam
      : 1;

  // UPDATE URL FILTERS

  function updateFilters(updates, replace = false) {
    setSelectedTransactionId(null);

    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous);

        Object.entries(updates).forEach(([key, value]) => {
          if (
            value === "" ||
            value == null ||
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

  // GET TRANSACTIONS

  const transactions = sortTransactions(
    getUniqueTransactions(accounts),
  );

  // FILTER BY DATE

  const isIncompleteRange =
    dateFilter === "custom" &&
    (!startDate || !endDate || startDate > endDate);

  const dateFilteredTransactions = isIncompleteRange
    ? []
    : filterTransactionsByPeriod(
        transactions,
        dateFilter,
        startDate,
        endDate,
      );

  // FILTER BY SEARCH AND TRANSACTION DIRECTION

  const filteredTransactions = dateFilteredTransactions.filter(
    (transaction) => {
      const searchableFields = [
        transaction.id,
        transaction.customerName,
        transaction.customerAccountNumber,
        transaction.recipientName,
        transaction.recipientNumber,
        transaction.senderName,
        transaction.senderNumber,
        transactionLabels[transaction.transactionType],
        transaction.type,
        transaction.amount,
        transaction.reason,
        transaction.narration,
        transaction.performedBy?.name,
      ];

      const matchesSearch = searchableFields.some((field) =>
        String(field ?? "").toLowerCase().includes(searchTerm),
      );

      const matchesType =
        transactionType === "all" ||
        transaction.type === transactionType;

      return matchesSearch && matchesType;
    },
  );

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

  // SELECTED TRANSACTION

  const selectedTransaction = paginatedTransactions.find(
    (transaction) => transaction.id === selectedTransactionId,
  );

  function handleViewTransaction(transactionId) {
    setSelectedTransactionId((previous) =>
      previous === transactionId ? null : transactionId,
    );
  }

  const hasFilters =
    search !== "" ||
    transactionType !== "all" ||
    dateFilter !== "all";

  // RESET FILTERS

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

  // HANDLE DATE FILTERS

  function handlePeriodChange(value) {
    updateFilters({
      period: value,
      startDate: "",
      endDate: "",
      page: 1,
    });
  }

  function handleStartDateChange(value) {
    updateFilters({
      startDate: value,
      page: 1,
    });
  }

  function handleEndDateChange(value) {
    updateFilters({
      endDate: value,
      page: 1,
    });
  }

  return (
    <main className="admin-transactions-page">
      <DashboardHeader
        title="Transactions"
        description="Monitor transactions across all customer accounts."
      />

      <section className="admin-transaction-management">
        <div className="admin-transaction-header">
          <div className="admin-transaction-heading">
            <h2 className="section-title">
              Transaction History
            </h2>

            <p className="section-description">
              View all banking activities on Ledgr.
            </p>
          </div>

          <span className="admin-transaction-count">
            {filteredTransactions.length}{" "}
            {filteredTransactions.length === 1
              ? "transaction"
              : "transactions"}
          </span>
        </div>

        {/* TRANSACTION FILTERS */}

        <div className="admin-transaction-filters">
          <div className="admin-transaction-search-wrapper">
            {isSearching ? (
              <Loader
                size={18}
                className="admin-transaction-search-icon search-loader"
              />
            ) : (
              <Search
                size={18}
                className="admin-transaction-search-icon"
                aria-hidden="true"
              />
            )}

            <input
              type="search"
              className="form-input admin-transaction-search"
              placeholder="Search customer, reference or reason"
              aria-label="Search transactions"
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
            className="transaction-type-filter"
            ariaLabel="Filter by transaction direction"
            onChange={(value) => {
              updateFilters({
                type: value,
                page: 1,
              });
            }}
          />

          <div className="transaction-date-filter">
            <DateRangeFilter
              period={dateFilter}
              onPeriodChange={handlePeriodChange}
              startDate={startDate}
              endDate={endDate}
              onStartDateChange={handleStartDateChange}
              onEndDateChange={handleEndDateChange}
            />
          </div>

          <button
            type="button"
            className="btn transaction-reset-filters"
            disabled={!hasFilters}
            onClick={resetFilters}
          >
            Reset
          </button>
        </div>

        {/* TRANSACTION RESULTS */}

        <div
          className={`admin-transaction-results ${
            isSearching ? "results-loading" : ""
          }`}
          aria-busy={isSearching}
          inert={isSearching}
        >
          {transactions.length === 0 ? (
            <div className="admin-transactions-empty">
              <ReceiptText
                size={28}
                className="admin-empty-icon"
              />

              <h3 className="admin-empty-title">
                No transactions yet
              </h3>

              <p className="admin-empty-description">
                Customer transactions will appear here.
              </p>
            </div>
          ) : (
            <>
              {/* TRANSACTION TABLE */}

              <div className="table-wrapper">
                <table className="admin-transaction-table">
                  <thead className="admin-transaction-table-header">
                    <tr className="table-row">
                      <th className="table-heading">Reference</th>
                      <th className="table-heading">Customer</th>
                      <th className="table-heading">Type</th>
                      <th className="table-heading">Amount</th>
                      <th className="table-heading">Fee</th>
                      <th className="table-heading">Date</th>
                      <th className="table-heading">Status</th>
                      <th className="table-heading">Details</th>
                    </tr>
                  </thead>

                  <tbody className="admin-transaction-table-body">
                    {paginatedTransactions.length === 0 ? (
                      <tr className="table-row">
                        <td
                          colSpan={8}
                          className="admin-transaction-empty-state"
                        >
                          {isIncompleteRange
                            ? "Select a valid start and end date."
                            : "No matching transactions found."}
                        </td>
                      </tr>
                    ) : (
                      paginatedTransactions.map((transaction) => (
                        <tr
                          key={transaction.id}
                          className={`table-row admin-transaction-row ${
                            selectedTransactionId === transaction.id
                              ? "admin-transaction-row-selected"
                              : ""
                          }`}
                        >
                          <td
                            className="table-cell admin-transaction-reference"
                            title={transaction.id}
                          >
                            {transaction.id
                              .slice(0, 8)
                              .toUpperCase()}
                          </td>

                          <td className="table-cell admin-transaction-customer">
                            <div className="transaction-customer-details">
                              <span className="transaction-customer-name">
                                {transaction.customerName}
                              </span>

                              <span className="transaction-customer-number">
                                {transaction.customerAccountNumber}
                              </span>
                            </div>
                          </td>

                          <td className="table-cell admin-transaction-type">
                            {transactionLabels[
                              transaction.transactionType
                            ] || transaction.transactionType}
                          </td>

                          <td className="table-cell admin-transaction-amount">
                            {formatCurrency(transaction.amount)}
                          </td>

                          <td className="table-cell admin-transaction-fee">
                            {formatCurrency(transaction.fee || 0)}
                          </td>

                          <td className="table-cell admin-transaction-date">
                            {formatDate(transaction.date)}
                          </td>

                          <td className="table-cell">
                            <span className="admin-transaction-status">
                              Successful
                            </span>
                          </td>

                          <td className="table-cell admin-transaction-details-cell">
                            <button
                              type="button"
                              className={`admin-transaction-view-button ${
                                selectedTransactionId === transaction.id
                                  ? "admin-transaction-view-active"
                                  : ""
                              }`}
                              aria-label={`View transaction ${transaction.id
                                .slice(0, 8)
                                .toUpperCase()}`}
                              aria-expanded={
                                selectedTransactionId === transaction.id
                              }
                              onClick={() =>
                                handleViewTransaction(transaction.id)
                              }
                            >
                              <Eye
                                size={15}
                                className="admin-transaction-view-icon"
                                aria-hidden="true"
                              />

                              <span className="admin-transaction-view-label">
                                View
                              </span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* PAGINATION */}

              <div className="customer-pagination">
                <p className="customer-pagination-info">
                  Showing{" "}
                  {filteredTransactions.length === 0
                    ? 0
                    : startIndex + 1}
                  {"–"}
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
                    onClick={() => setCurrentPage(activePage - 1)}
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
                    onClick={() => setCurrentPage(activePage + 1)}
                  >
                    Next
                    <ChevronRight
                      size={16}
                      className="pagination-icon"
                    />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* SELECTED TRANSACTION DETAILS */}

      {selectedTransaction && !isSearching && (
        <AdminTransactionDetails
          transaction={selectedTransaction}
          onClose={() => setSelectedTransactionId(null)}
        />
      )}
    </main>
  );
}

export default AdminTransactions;