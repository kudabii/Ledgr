import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import {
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
import CustomerSearch from "./CustomerSearch";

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

// TRANSACTION DETAILS MODAL

function AdminTransactionDetails({ transaction, onClose }) {
  const dialogRef = useRef(null);

  const isAdjustment = isAdminAdjustment(transaction);
  const isCredit = transaction.type === "credit";

  const reason = transaction.reason || transaction.narration;
  const performedBy = transaction.performedBy;

  const amount = Number(transaction.amount);
  const fee = Number(transaction.fee ?? 0);

  const total =
    Math.round(
      (isCredit ? amount - fee : amount + fee) * 100,
    ) / 100;

  const senderName =
    transaction.senderName || transaction.sender;

  const recipientName =
    transaction.recipientName || transaction.recipient;

  // OPEN MODAL AND RESTORE FOCUS ON CLOSE

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    if (!dialog) return;

    dialog.showModal();

    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow = previousOverflow;

      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus();
      }
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="admin-transaction-modal"
      aria-labelledby="admin-transaction-details-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section className="admin-transaction-details">
        <div className="admin-transaction-details-header">
          <div className="admin-transaction-details-heading">
            <h2
              id="admin-transaction-details-title"
              className="admin-transaction-details-title"
            >
              Transaction Details
            </h2>

            <p className="admin-transaction-details-description">
              Review the information associated with this
              transaction.
            </p>
          </div>

          <button
            type="button"
            className="admin-transaction-details-close"
            aria-label="Close transaction details"
            onClick={onClose}
            autoFocus
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {/* TRANSACTION SUMMARY */}

        <div className="admin-transaction-modal-summary">
          <span className="admin-transaction-modal-summary-label">
            Transaction amount
          </span>

          <strong className="admin-transaction-modal-amount">
            {formatCurrency(amount)}
          </strong>

          <span className="admin-transaction-status">
            Successful
          </span>
        </div>

        {/* TRANSACTION INFORMATION */}

        <dl className="admin-transaction-details-grid">
          <div className="admin-transaction-detail-item">
            <dt>Customer</dt>
            <dd>
              {transaction.customerName || "Not available"}
            </dd>
          </div>

          <div className="admin-transaction-detail-item">
            <dt>Account number</dt>
            <dd>
              {transaction.customerAccountNumber ||
                "Not available"}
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
              {isCredit ? "Credit" : "Debit"}
            </dd>
          </div>

          {senderName && (
            <div className="admin-transaction-detail-item">
              <dt>Sender</dt>

              <dd>{senderName}</dd>

              {transaction.senderNumber && (
                <dd className="admin-transaction-party-number">
                  {transaction.senderNumber}
                </dd>
              )}
            </div>
          )}

          {recipientName && (
            <div className="admin-transaction-detail-item">
              <dt>Recipient</dt>

              <dd>{recipientName}</dd>

              {transaction.recipientNumber && (
                <dd className="admin-transaction-party-number">
                  {transaction.recipientNumber}
                </dd>
              )}
            </div>
          )}

          <div className="admin-transaction-detail-item">
            <dt>Transaction fee</dt>
            <dd>{formatCurrency(fee)}</dd>
          </div>

          <div className="admin-transaction-detail-item">
            <dt>
              {isCredit ? "Total credited" : "Total deducted"}
            </dt>

            <dd className="admin-transaction-total-value">
              {formatCurrency(total)}
            </dd>
          </div>

          <div className="admin-transaction-detail-item">
            <dt>Date and time</dt>
            <dd>{formatDate(transaction.date)}</dd>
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

        {/* REASON OR NARRATION */}

        {isAdjustment ? (
          <div className="admin-transaction-reason-section">
            <h3 className="admin-transaction-reason-title">
              {isCredit
                ? "Reason for credit"
                : "Reason for debit"}
            </h3>

            <p
              className={`admin-transaction-reason-text ${
                !reason
                  ? "admin-transaction-reason-unavailable"
                  : ""
              }`}
            >
              {reason ||
                "No reason was recorded for this transaction."}
            </p>
          </div>
        ) : (
          <div className="admin-transaction-reason-section">
            <h3 className="admin-transaction-reason-title">
              Transaction narration
            </h3>

            <p className="admin-transaction-reason-text">
              {transaction.narration || "—"}
            </p>
          </div>
        )}

        {/* TRANSACTION REFERENCE */}

        <div className="admin-transaction-modal-reference">
          <span className="admin-transaction-reference-label">
            Transaction reference
          </span>

          <span className="admin-transaction-full-reference">
            {transaction.id}
          </span>
        </div>

        {/* MODAL ACTIONS */}

        <div className="admin-transaction-modal-actions">
          <button
            type="button"
            className="btn btn-primary admin-transaction-modal-done"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </section>
    </dialog>
  );
}

function AdminTransactions() {
  const { accounts } = useAccounts();

  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedTransactionId, setSelectedTransactionId] =
    useState(null);

  // URL FILTERS

  const search = searchParams.get("search") || "";
  const customerNumber = searchParams.get("customer") || "";

  const searchCustomer = accounts.find(
    (account) => account.accountNumber === customerNumber,
  );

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

  const isSearching =
    !customerNumber && Boolean(search) && search !== debouncedSearch;

  const searchTerm = search ? debouncedSearch.trim().toLowerCase() : "";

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
        transaction.recipient,
        transaction.recipientNumber,
        transaction.senderName,
        transaction.sender,
        transaction.senderNumber,
        transactionLabels[transaction.transactionType],
        transaction.type,
        transaction.amount,
        transaction.reason,
        transaction.narration,
        transaction.performedBy?.name,
      ];

      const matchesSearch = customerNumber
        ? [
            transaction.customerAccountNumber,
            transaction.senderNumber,
            transaction.recipientNumber,
          ].some((number) => String(number ?? "") === customerNumber)
        : searchableFields.some((field) =>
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
    setSelectedTransactionId(transactionId);
  }

  function handleCloseTransaction() {
    setSelectedTransactionId(null);
  }

  const hasFilters =
    search !== "" ||
    customerNumber !== "" ||
    transactionType !== "all" ||
    dateFilter !== "all";

  // RESET FILTERS

  function resetFilters() {
    updateFilters({
      search: "",
      customer: "",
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

  function handleDateRangeChange(startDate, endDate) {
    updateFilters({ period: "custom", startDate, endDate, page: 1 });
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
          <CustomerSearch
            accounts={accounts}
            search={search}
            selectedNumber={customerNumber}
            selectedName={searchCustomer?.name || customerNumber}
            wrapperClass="admin-transaction-search-wrapper"
            inputClass="admin-transaction-search"
            iconClass="admin-transaction-search-icon"
            placeholder="Search customer, reference or reason"
            ariaLabel="Search transactions"
            allowFreeText
            onSearch={(value) => {
              updateFilters(
                { search: value, customer: "", page: 1 },
                true,
              );
            }}
            onSelect={(accountNumber) => {
              updateFilters({
                search: "",
                customer: accountNumber,
                page: 1,
              });
            }}
            onClear={() => {
              updateFilters({ search: "", customer: "", page: 1 });
            }}
          />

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
              onRangeChange={handleDateRangeChange}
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

                          <td className="table-cell admin-transaction-details-cell">
                            <button
                              type="button"
                              className="admin-transaction-view-button"
                              aria-haspopup="dialog"
                              aria-label={`View transaction ${transaction.id
                                .slice(0, 8)
                                .toUpperCase()}`}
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

      {/* TRANSACTION DETAILS MODAL */}

      {selectedTransaction && !isSearching && (
        <AdminTransactionDetails
          key={selectedTransaction.id}
          transaction={selectedTransaction}
          onClose={handleCloseTransaction}
        />
      )}
    </main>
  );
}

export default AdminTransactions;