import { useSearchParams } from "react-router-dom";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ReceiptText,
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

function AdminTransactions() {
  const { accounts } = useAccounts();

  const [searchParams, setSearchParams] = useSearchParams();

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
              placeholder="Search customer or reference"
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
                    </tr>
                  </thead>

                  <tbody className="admin-transaction-table-body">
                    {paginatedTransactions.length === 0 ? (
                      <tr className="table-row">
                        <td
                          colSpan={7}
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
                          className="table-row admin-transaction-row"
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
    </main>
  );
}

export default AdminTransactions;