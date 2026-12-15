import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  SearchX,
} from "lucide-react";

import useDebounce from "../hooks/useDebounce";
import Loader from "./Loader";
import Dropdown from "./Dropdown";
import TransactionReceiptModal from "./TransactionReceiptModal";

import {
  transactionLabels,
  formatCurrency,
  formatDate,
  sortTransactions,
} from "../utils/transactionUtils";

const TRANSACTIONS_PER_PAGE = 10;

const TRANSACTION_TYPES = [
  { label: "All transactions", value: "all" },
  { label: "Credits", value: "credit" },
  { label: "Debits", value: "debit" },
  { label: "Deposits", value: "deposit" },
  { label: "Withdrawals", value: "withdraw" },
  { label: "Internal transfers", value: "internal-transfer" },
  { label: "External transfers", value: "external-transfer" },
  { label: "Admin credits", value: "admin-credit" },
  { label: "Admin debits", value: "admin-debit" },
];

// GET LOCAL DATE

function getLocalDate(date) {
  return new Date(date).toLocaleDateString("en-CA", {
    timeZone: "Africa/Lagos",
  });
}

function TransactionHistory({ transactions = [] }) {
  const [searchParams, setSearchParams] = useSearchParams();

  // GET FILTERS FROM URL

  const searchQuery = searchParams.get("search") || "";
  const requestedType = searchParams.get("type") || "all";

  const transactionType = TRANSACTION_TYPES.some(
    (option) => option.value === requestedType,
  )
    ? requestedType
    : "all";

  const startDate = searchParams.get("from") || "";
  const endDate = searchParams.get("to") || "";

  const requestedPage = Number(searchParams.get("page"));

  const currentPage =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  const [selectedTransaction, setSelectedTransaction] =
    useState(null);

  // DEBOUNCED SEARCH

  const debouncedSearch = useDebounce(searchQuery, 300);

  const isSearching = searchQuery !== debouncedSearch;

  const normalizedQuery = debouncedSearch.trim().toLowerCase();

  const today = getLocalDate(new Date());

  const isInvalidDateRange =
    startDate && endDate && startDate > endDate;

  const hasActiveFilters =
    searchQuery !== "" ||
    transactionType !== "all" ||
    startDate !== "" ||
    endDate !== "";

  // FILTER TRANSACTIONS

  const filteredTransactions = transactions.filter((transaction) => {
    const searchableFields = [
      transactionLabels[transaction.transactionType],
      transaction.transactionType,
      transaction.type,
      transaction.recipientName,
      transaction.recipient,
      transaction.recipientNumber,
      transaction.senderName,
      transaction.sender,
      transaction.senderNumber,
      transaction.amount,
      formatCurrency(transaction.amount),
      transaction.id,
    ];

    const matchesSearch = searchableFields.some((field) =>
      String(field ?? "")
        .toLowerCase()
        .includes(normalizedQuery),
    );

    const matchesType =
      transactionType === "all" ||
      transaction.type === transactionType ||
      transaction.transactionType === transactionType;

    const transactionDate = getLocalDate(transaction.date);

    const matchesStartDate =
      !startDate || transactionDate >= startDate;

    const matchesEndDate =
      !endDate || transactionDate <= endDate;

    return (
      matchesSearch &&
      matchesType &&
      matchesStartDate &&
      matchesEndDate &&
      !isInvalidDateRange
    );
  });

  // SORT TRANSACTIONS

  const sortedTransactions = sortTransactions(filteredTransactions);

  // PAGINATION

  const totalPages = Math.max(
    1,
    Math.ceil(sortedTransactions.length / TRANSACTIONS_PER_PAGE),
  );

  const activePage = Math.min(currentPage, totalPages);

  const startIndex =
    (activePage - 1) * TRANSACTIONS_PER_PAGE;

  const endIndex =
    startIndex + TRANSACTIONS_PER_PAGE;

  const paginatedTransactions = sortedTransactions.slice(
    startIndex,
    endIndex,
  );

  // UPDATE URL FILTER

  function updateFilter(key, value, replace = false) {
    setSearchParams(
      (previousParams) => {
        const params = new URLSearchParams(previousParams);

        if (!value || (key === "type" && value === "all")) {
          params.delete(key);
        } else {
          params.set(key, value);
        }

        // RESET PAGINATION WHEN FILTERS CHANGE

        params.delete("page");

        return params;
      },
      { replace, preventScrollReset: true },
    );
  }

  // UPDATE SEARCH

  function handleSearchChange(event) {
    updateFilter("search", event.target.value, true);
  }

  // UPDATE TRANSACTION TYPE

  function handleTypeChange(value) {
    updateFilter("type", value);
  }

  // UPDATE DATE FILTERS

  function handleStartDateChange(event) {
    updateFilter("from", event.target.value);
  }

  function handleEndDateChange(event) {
    updateFilter("to", event.target.value);
  }

  // RESET FILTERS

  function handleResetFilters() {
    setSearchParams(
      (previousParams) => {
        const params = new URLSearchParams(previousParams);

        params.delete("search");
        params.delete("type");
        params.delete("from");
        params.delete("to");
        params.delete("page");

        return params;
      },
      { preventScrollReset: true },
    );
  }

  // CHANGE PAGE

  function handlePageChange(page) {
    if (page < 1 || page > totalPages || isSearching) {
      return;
    }

    setSearchParams(
      (previousParams) => {
        const params = new URLSearchParams(previousParams);

        if (page === 1) {
          params.delete("page");
        } else {
          params.set("page", String(page));
        }

        return params;
      },
      { preventScrollReset: true },
    );
  }

  // OPEN TRANSACTION RECEIPT

  function handleViewReceipt(transaction) {
    setSelectedTransaction(transaction);
  }

  // CLOSE TRANSACTION RECEIPT

  function handleCloseReceipt() {
    setSelectedTransaction(null);
  }

  return (
    <section className="transaction-history">
      <div className="transaction-history-header">
        <h2 className="section-title">
          Transaction History
        </h2>

        <p className="section-description">
          View and manage your previous transactions.
        </p>
      </div>

      {/* SEARCH AND FILTER CONTROLS */}

      {transactions.length > 0 && (
        <div className="transaction-history-controls">
          <div className="transaction-history-filters">
            <div className="transaction-search">
              <div className="transaction-search-wrapper">
                {isSearching ? (
                  <Loader
                    size={18}
                    className="transaction-search-icon search-loader"
                  />
                ) : (
                  <Search
                    size={18}
                    className="transaction-search-icon"
                    aria-hidden="true"
                  />
                )}

                <input
                  className="form-input transaction-search-input"
                  type="search"
                  placeholder="Search transactions..."
                  aria-label="Search transactions"
                  value={searchQuery}
                  onChange={handleSearchChange}
                />
              </div>
            </div>

            <div className="transaction-type-filter">
              <Dropdown
                options={TRANSACTION_TYPES}
                value={transactionType}
                onChange={handleTypeChange}
                ariaLabel="Filter by transaction type"
                className="transaction-type-dropdown"
              />
            </div>

            <div className="transaction-date-filters">
              <div className="transaction-date-filter-group">
                <label
                  className="form-label transaction-date-filter-label"
                  htmlFor="history-start-date"
                >
                  From
                </label>

                <input
                  className="form-input transaction-date-filter-input"
                  id="history-start-date"
                  type="date"
                  value={startDate}
                  max={endDate || today}
                  onChange={handleStartDateChange}
                />
              </div>

              <div className="transaction-date-filter-group">
                <label
                  className="form-label transaction-date-filter-label"
                  htmlFor="history-end-date"
                >
                  To
                </label>

                <input
                  className="form-input transaction-date-filter-input"
                  id="history-end-date"
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  max={today}
                  onChange={handleEndDateChange}
                />
              </div>
            </div>
          </div>

          <div className="transaction-filter-summary">
            <p
              className="transaction-results-count"
              aria-live="polite"
            >
              {isSearching
                ? "Searching..."
                : `${sortedTransactions.length} of ${transactions.length} transactions`}
            </p>

            {hasActiveFilters && (
              <button
                className="btn btn-secondary transaction-reset-filters"
                type="button"
                onClick={handleResetFilters}
              >
                Reset filters
              </button>
            )}
          </div>

          {isInvalidDateRange && (
            <p
              className="transaction-filter-error text-error"
              role="alert"
            >
              The start date cannot be after the end date.
            </p>
          )}
        </div>
      )}

      {/* TRANSACTION RESULTS */}

      <div
        className={`transaction-history-results ${
          isSearching ? "results-loading" : ""
        }`}
        aria-busy={isSearching}
        inert={isSearching}
      >
        {transactions.length === 0 ? (
          <div className="transaction-empty-state">
            <h3 className="empty-state-title">
              No transactions yet
            </h3>

            <p className="empty-state-description">
              Your transactions will appear here once you
              start using your account.
            </p>
          </div>
        ) : sortedTransactions.length === 0 ? (
          <div className="transaction-empty-state">
            <SearchX
              className="empty-state-icon"
              size={32}
            />

            <h3 className="empty-state-title">
              No matching transactions
            </h3>

            <p className="empty-state-description">
              Try adjusting your search or filters.
            </p>

            <button
              className="btn btn-secondary"
              type="button"
              onClick={handleResetFilters}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <>
            <div className="table-wrapper">
              <table className="transaction-table">
                <thead className="transaction-table-header">
                  <tr className="table-row">
                    <th className="table-heading">Date</th>
                    <th className="table-heading">Description</th>
                    <th className="table-heading">Type</th>
                    <th className="table-heading">Amount</th>
                    <th className="table-heading">Fee</th>
                    <th className="table-heading">Status</th>
                  </tr>
                </thead>

                <tbody className="transaction-table-body">
                  {paginatedTransactions.map((transaction) => (
                    <tr
                      className="table-row transaction-row transaction-row-clickable"
                      key={transaction.id}
                      onClick={() => handleViewReceipt(transaction)}
                    >
                      <td className="table-cell transaction-date">
                        {formatDate(transaction.date)}
                      </td>

                      <td className="table-cell">
                        <button
                          className="transaction-receipt-trigger"
                          type="button"
                          aria-haspopup="dialog"
                          aria-label={`View receipt for ${
                            transactionLabels[
                              transaction.transactionType
                            ] || transaction.type
                          }, ${formatCurrency(transaction.amount)}, ${formatDate(transaction.date)}`}
                          onClick={(event) => {
                            event.stopPropagation();
                            handleViewReceipt(transaction);
                          }}
                        >
                          <span className="transaction-description">
                            <span className="transaction-name">
                              {transactionLabels[
                                transaction.transactionType
                              ] || transaction.type}
                            </span>

                            {(transaction.recipientName ||
                              transaction.recipient) && (
                              <span className="transaction-recipient">
                                To:{" "}
                                {transaction.recipientName ||
                                  transaction.recipient}
                              </span>
                            )}

                            {(transaction.senderName ||
                              transaction.sender) && (
                              <span className="transaction-sender">
                                From:{" "}
                                {transaction.senderName ||
                                  transaction.sender}
                              </span>
                            )}
                          </span>
                        </button>
                      </td>

                      <td className="table-cell">
                        <span
                          className={`transaction-type type-${transaction.type}`}
                        >
                          {transaction.type}
                        </span>
                      </td>

                      <td className="table-cell">
                        <span
                          className={`transaction-amount amount-${transaction.type}`}
                        >
                          {transaction.type === "credit"
                            ? "+"
                            : "-"}
                          {formatCurrency(transaction.amount)}
                        </span>
                      </td>

                      <td className="table-cell transaction-fee">
                        {formatCurrency(transaction.fee ?? 0)}
                      </td>

                      <td className="table-cell">
                        <span className="transaction-status status-successful">
                          Successful
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}

            <div className="transaction-history-pagination">
              <p className="transaction-pagination-summary">
                Showing {startIndex + 1}–
                {Math.min(endIndex, sortedTransactions.length)}{" "}
                of {sortedTransactions.length} transactions
              </p>

              {totalPages > 1 && (
                <nav
                  className="transaction-pagination-controls"
                  aria-label="Transaction history pagination"
                >
                  <button
                    className="pagination-button transaction-pagination-button"
                    type="button"
                    aria-label="Previous page"
                    disabled={activePage === 1}
                    onClick={() =>
                      handlePageChange(activePage - 1)
                    }
                  >
                    <ChevronLeft
                      className="pagination-icon"
                      size={18}
                    />
                  </button>

                  <span
                    className="transaction-pagination-page"
                    aria-live="polite"
                  >
                    Page {activePage} of {totalPages}
                  </span>

                  <button
                    className="pagination-button transaction-pagination-button"
                    type="button"
                    aria-label="Next page"
                    disabled={activePage === totalPages}
                    onClick={() =>
                      handlePageChange(activePage + 1)
                    }
                  >
                    <ChevronRight
                      className="pagination-icon"
                      size={18}
                    />
                  </button>
                </nav>
              )}
            </div>
          </>
        )}
      </div>

      {/* TRANSACTION RECEIPT MODAL */}

      {selectedTransaction && (
        <TransactionReceiptModal
          transaction={selectedTransaction}
          onClose={handleCloseReceipt}
        />
      )}
    </section>
  );
}

export default TransactionHistory;