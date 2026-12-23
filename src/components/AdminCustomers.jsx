import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { useAccounts } from "../context/AccountsContext";
import { useApprovals } from "../context/ApprovalsContext";
import useDebounce from "../hooks/useDebounce";

import DashboardHeader from "./DashboardHeader";
import CustomerTable from "./CustomerTable";
import AdminBalanceModal from "./AdminBalanceModal";
import Toast from "./Toast";
import Dropdown from "./Dropdown";
import CustomerSearch from "./CustomerSearch";

const CUSTOMERS_PER_PAGE = 10;

const ACCOUNT_TYPE_OPTIONS = [
  { value: "all", label: "All account types" },
  { value: "individual", label: "Individual" },
  { value: "business", label: "Business" },
];

const ACCOUNT_STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "frozen", label: "Frozen" },
  { value: "suspended", label: "Suspended" },
];

function matchesCustomerSearch(account, term) {
  return (
    account.name.toLowerCase().includes(term) ||
    String(account.accountNumber).includes(term)
  );
}

function AdminCustomers() {
  const { accounts } = useAccounts();
  const { submitStatusRequest } = useApprovals();

  const [searchParams, setSearchParams] = useSearchParams();

  // URL FILTERS

  const search = searchParams.get("search") || "";
  const customerNumber = searchParams.get("customer") || "";

  const searchCustomer = accounts.find(
    (account) => account.accountNumber === customerNumber,
  );

  const typeParam = searchParams.get("type");
  const statusParam = searchParams.get("status");

  const accountType = ACCOUNT_TYPE_OPTIONS.some(
    (option) => option.value === typeParam,
  )
    ? typeParam
    : "all";

  const accountStatus = ACCOUNT_STATUS_OPTIONS.some(
    (option) => option.value === statusParam,
  )
    ? statusParam
    : "all";

  const pageParam = Number(searchParams.get("page"));

  const currentPage =
    Number.isSafeInteger(pageParam) && pageParam > 0
      ? pageParam
      : 1;

  const [selectedAccount, setSelectedAccount] = useState("");
  const [operation, setOperation] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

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
            (key === "status" && value === "all") ||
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

  // ACCOUNT TYPE AND STATUS APPLY TO THE TABLE AND SUGGESTIONS.

  const eligibleCustomers = accounts.filter((account) => {
    const matchesType =
      accountType === "all" || account.type === accountType;

    const matchesStatus =
      accountStatus === "all" || account.status === accountStatus;

    return matchesType && matchesStatus;
  });

  const filteredCustomers = eligibleCustomers.filter((account) =>
    customerNumber
      ? account.accountNumber === customerNumber
      : matchesCustomerSearch(account, searchTerm),
  );

  // PAGINATION

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / CUSTOMERS_PER_PAGE),
  );

  const activePage = Math.min(currentPage, totalPages);

  const startIndex = (activePage - 1) * CUSTOMERS_PER_PAGE;

  const paginatedCustomers = filteredCustomers.slice(
    startIndex,
    startIndex + CUSTOMERS_PER_PAGE,
  );

  const selectedCustomer = accounts.find(
    (account) => account.accountNumber === selectedAccount,
  );

  const hasFilters =
    search !== "" ||
    customerNumber !== "" ||
    accountType !== "all" ||
    accountStatus !== "all";

  // RESET FILTERS

  function resetFilters() {
    updateFilters({
      search: "",
      customer: "",
      type: "all",
      status: "all",
      page: 1,
    });
  }

  // OPEN BALANCE MODAL

  function openBalanceModal(accountNumber, type) {
    setSelectedAccount(accountNumber);
    setOperation(type);
  }

  // CLOSE BALANCE MODAL

  function closeBalanceModal() {
    setSelectedAccount("");
    setOperation("");
  }

  // SUCCESSFUL BALANCE UPDATE

  function handleBalanceSuccess(successMessage) {
    setMessage(successMessage);
    setMessageType("success");
  }

  // SUBMIT ACCOUNT STATUS APPROVAL REQUEST

  function handleStatusUpdate(
    accountNumber,
    status,
    details = {},
  ) {
    const result = submitStatusRequest(
      accountNumber,
      status,
      details,
    );

    setMessage(result.message);
    setMessageType(result.success ? "success" : "error");

    return result;
  }

  return (
    <main className="admin-customers-page">
      <DashboardHeader
        title="Customers"
        description="View and manage Ledgr customer accounts."
      />

      <section className="admin-customer-management">
        <div className="admin-customer-header">
          <div className="admin-customer-heading">
            <h2 className="section-title">
              Customer Accounts
            </h2>

            <p className="section-description">
              Manage balances and account restrictions.
            </p>
          </div>

          <span className="customer-count">
            {accounts.length} customers
          </span>
        </div>

        {/* CUSTOMER FILTERS */}

        <div className="customer-filters">
          <CustomerSearch
            accounts={eligibleCustomers}
            search={search}
            selectedNumber={customerNumber}
            selectedName={searchCustomer?.name || customerNumber}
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
            options={ACCOUNT_TYPE_OPTIONS}
            value={accountType}
            className="customer-type-filter"
            ariaLabel="Filter by account type"
            onChange={(value) => {
              updateFilters({
                type: value,
                page: 1,
              });
            }}
          />

          <Dropdown
            options={ACCOUNT_STATUS_OPTIONS}
            value={accountStatus}
            className="customer-status-filter"
            ariaLabel="Filter by account status"
            onChange={(value) => {
              updateFilters({
                status: value,
                page: 1,
              });
            }}
          />

          <button
            type="button"
            className="btn customer-reset-filters"
            onClick={resetFilters}
            disabled={!hasFilters}
          >
            Reset
          </button>
        </div>

        {/* CUSTOMER TABLE */}

        <div
          className={`customer-results ${
            isSearching ? "results-loading" : ""
          }`}
          aria-busy={isSearching}
          inert={isSearching}
        >
          <CustomerTable
            customers={paginatedCustomers}
            onBalanceUpdate={openBalanceModal}
            onStatusUpdate={handleStatusUpdate}
          />
        </div>

        {/* PAGINATION */}

        <div className="customer-pagination">
          <p className="customer-pagination-info">
            Showing{" "}
            {filteredCustomers.length === 0
              ? 0
              : startIndex + 1}
            {"–"}
            {Math.min(
              startIndex + CUSTOMERS_PER_PAGE,
              filteredCustomers.length,
            )}{" "}
            of {filteredCustomers.length} accounts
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
      </section>

      {/* BALANCE MODAL */}

      {selectedCustomer && operation && (
        <AdminBalanceModal
          account={selectedCustomer}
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

export default AdminCustomers;