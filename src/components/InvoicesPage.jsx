import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useInvoices } from "../context/InvoicesContext";
import { useAccounts } from "../context/AccountsContext";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../utils/transactionUtils";

import DashboardHeader from "./DashboardHeader";
import CreateInvoice from "./CreateInvoice";
import InvoiceDetails from "./InvoiceDetails";
import Dropdown from "./Dropdown";

import {
  Plus,
  Search,
  ReceiptText,
  CircleCheck,
  Clock3,
  CircleAlert,
  FileText,
  SearchX,
  X,
  Eye,
} from "lucide-react";

import "./InvoicesPage.css";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "overdue", label: "Overdue" },
  { value: "cancelled", label: "Cancelled" },
];

const VALID_STATUSES = STATUS_OPTIONS.map(
  (option) => option.value,
);

// FORMAT DATE

function formatDate(date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  }).format(new Date(date));
}

function InvoicesPage() {
  const { getInvoices } = useInvoices();
  const { getAccount } = useAccounts();
  const { user } = useAuth();

  const [searchParams, setSearchParams] = useSearchParams();

  // URL FILTERS

  const search = searchParams.get("search") || "";
  const statusParam = searchParams.get("status");

  const statusFilter = VALID_STATUSES.includes(statusParam)
    ? statusParam
    : "all";

  const [showCreateInvoice, setShowCreateInvoice] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);

  const account = getAccount(user.accountNumber);
  const invoices = getInvoices();

  const isRestricted = account?.status !== "active";

  // UPDATE URL FILTERS

  function updateFilters(updates, replace = false) {
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous);

        Object.entries(updates).forEach(([key, value]) => {
          if (
            value === "" ||
            value == null ||
            (key === "status" && value === "all")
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

  function setSearch(value) {
    updateFilters({ search: value }, true);
  }

  function setStatusFilter(value) {
    updateFilters({ status: value });
  }

  function resetFilters() {
    updateFilters({
      search: "",
      status: "all",
    });
  }

  // GET SELECTED INVOICE

  const selectedInvoice = invoices.find(
    (invoice) => invoice.id === selectedInvoiceId,
  );

  // HANDLE INVOICE CREATION

  function handleInvoiceCreated(invoice) {
    setShowCreateInvoice(false);
    resetFilters();

    setSuccessMessage(
      `Invoice ${invoice.invoiceNumber} created successfully.`,
    );
  }

  // OPEN INVOICE FORM

  function handleOpenCreateInvoice() {
    if (isRestricted) return;

    setSuccessMessage("");
    setSelectedInvoiceId(null);
    setShowCreateInvoice(true);
  }

  // OPEN INVOICE DETAILS

  function handleViewInvoice(invoiceId) {
    setSuccessMessage("");
    setShowCreateInvoice(false);
    setSelectedInvoiceId(invoiceId);
  }

  // CLOSE INVOICE DETAILS

  function handleCloseInvoice() {
    setSelectedInvoiceId(null);
  }

  // CALCULATE INVOICE SUMMARY

  const totalInvoiced = invoices
    .filter((invoice) => invoice.status !== "cancelled")
    .reduce((sum, invoice) => sum + invoice.total, 0);

  const totalPaid = invoices
    .filter((invoice) => invoice.status === "paid")
    .reduce((sum, invoice) => sum + invoice.total, 0);

  const totalOutstanding = invoices
    .filter((invoice) =>
      ["pending", "overdue"].includes(invoice.status),
    )
    .reduce((sum, invoice) => sum + invoice.total, 0);

  const totalOverdue = invoices
    .filter((invoice) => invoice.status === "overdue")
    .reduce((sum, invoice) => sum + invoice.total, 0);

  // SUMMARY CARDS

  const summaryCards = [
    {
      label: "Total invoiced",
      amount: totalInvoiced,
      icon: ReceiptText,
      type: "total",
    },
    {
      label: "Paid",
      amount: totalPaid,
      icon: CircleCheck,
      type: "paid",
    },
    {
      label: "Outstanding",
      amount: totalOutstanding,
      icon: Clock3,
      type: "outstanding",
    },
    {
      label: "Overdue",
      amount: totalOverdue,
      icon: CircleAlert,
      type: "overdue",
    },
  ];

  // FILTER INVOICES

  const searchTerm = search.trim().toLowerCase();

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch =
      invoice.invoiceNumber.toLowerCase().includes(searchTerm) ||
      invoice.customerName.toLowerCase().includes(searchTerm) ||
      invoice.customerEmail.toLowerCase().includes(searchTerm);

    const matchesStatus =
      statusFilter === "all" ||
      invoice.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <main className="invoices-page">
      <DashboardHeader
        title="Invoices"
        description="Create, manage and track your business invoices."
      />

      <div className="invoices-page-content">
        {isRestricted && (
          <div className="invoice-restriction-warning" role="alert">
            <CircleAlert size={20} />

            <p>
              Invoice operations are unavailable while your
              account is restricted.
            </p>
          </div>
        )}

        {/* SUCCESS MESSAGE */}

        {successMessage && (
          <div className="invoice-success-message" role="status">
            <CircleCheck size={20} />

            <p>{successMessage}</p>

            <button
              type="button"
              className="invoice-dismiss-message"
              aria-label="Dismiss success message"
              onClick={() => setSuccessMessage("")}
            >
              <X size={18} />
            </button>
          </div>
        )}

        {selectedInvoice && account ? (
          <InvoiceDetails
            key={selectedInvoice.id}
            invoice={selectedInvoice}
            account={account}
            onClose={handleCloseInvoice}
          />
        ) : showCreateInvoice && !isRestricted ? (
          <CreateInvoice
            onClose={() => setShowCreateInvoice(false)}
            onSuccess={handleInvoiceCreated}
          />
        ) : (
          <>
            {/* INVOICE SUMMARY */}

            <section
              className="invoice-summary-grid"
              aria-label="Invoice overview"
            >
              {summaryCards.map(
                ({ label, amount, icon: Icon, type }) => (
                  <article
                    key={type}
                    className={`invoice-summary-card invoice-summary-${type}`}
                  >
                    <div className="invoice-summary-header">
                      <span className="invoice-summary-label">
                        {label}
                      </span>

                      <span className="invoice-summary-icon">
                        <Icon size={19} />
                      </span>
                    </div>

                    <h2 className="invoice-summary-amount">
                      {formatCurrency(amount)}
                    </h2>
                  </article>
                ),
              )}
            </section>

            {/* INVOICE HISTORY */}

            <section className="invoice-history">
              <div className="invoice-history-header">
                <div className="invoice-history-heading">
                  <h2 className="section-title">
                    All invoices
                  </h2>

                  <p className="invoice-history-description">
                    Manage and monitor your customer invoices.
                  </p>
                </div>

                <button
                  type="button"
                  className="btn invoice-create-button"
                  disabled={isRestricted}
                  onClick={handleOpenCreateInvoice}
                >
                  <Plus size={18} />
                  Create invoice
                </button>
              </div>

              {/* INVOICE FILTERS */}

              <div className="invoice-toolbar">
                <div className="invoice-search">
                  <Search size={18} aria-hidden="true" />

                  <input
                    type="search"
                    className="invoice-search-input"
                    placeholder="Search invoices..."
                    aria-label="Search invoices"
                    value={search}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                  />
                </div>

                <Dropdown
                  className="invoice-status-dropdown"
                  options={STATUS_OPTIONS}
                  value={statusFilter}
                  onChange={setStatusFilter}
                  ariaLabel="Filter invoices by status"
                  placeholder="All statuses"
                />
              </div>

              {/* INVOICE TABLE */}

              {filteredInvoices.length > 0 ? (
                <div className="invoice-table-wrapper">
                  <table className="invoice-table">
                    <thead>
                      <tr>
                        <th scope="col">Invoice</th>
                        <th scope="col">Customer</th>
                        <th scope="col">Issue date</th>
                        <th scope="col">Due date</th>
                        <th scope="col">Amount</th>
                        <th scope="col">Status</th>
                        <th scope="col">Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredInvoices.map((invoice) => (
                        <tr key={invoice.id}>
                          <td className="invoice-number">
                            <button
                              type="button"
                              className="invoice-number-button"
                              onClick={() =>
                                handleViewInvoice(invoice.id)
                              }
                            >
                              {invoice.invoiceNumber}
                            </button>
                          </td>

                          <td>
                            <div className="invoice-customer">
                              <span className="invoice-customer-name">
                                {invoice.customerName}
                              </span>

                              <span className="invoice-customer-email">
                                {invoice.customerEmail}
                              </span>
                            </div>
                          </td>

                          <td>
                            {formatDate(invoice.issueDate)}
                          </td>

                          <td>
                            {formatDate(invoice.dueDate)}
                          </td>

                          <td className="invoice-table-amount">
                            {formatCurrency(invoice.total)}
                          </td>

                          <td>
                            <span
                              className={`invoice-status invoice-status-${invoice.status}`}
                            >
                              {invoice.status}
                            </span>
                          </td>

                          <td className="invoice-table-actions">
                            <button
                              type="button"
                              className="invoice-view-button"
                              aria-label={`View invoice ${invoice.invoiceNumber}`}
                              onClick={() =>
                                handleViewInvoice(invoice.id)
                              }
                            >
                              <Eye size={17} />
                              <span>View</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="invoice-empty-state">
                  <div className="invoice-empty-icon">
                    {invoices.length === 0 ? (
                      <FileText size={28} />
                    ) : (
                      <SearchX size={28} />
                    )}
                  </div>

                  <h3 className="invoice-empty-title">
                    {invoices.length === 0
                      ? "No invoices yet"
                      : "No matching invoices"}
                  </h3>

                  <p className="invoice-empty-description">
                    {invoices.length === 0
                      ? "Create your first invoice to start tracking customer payments."
                      : "Try a different search or change your status filter."}
                  </p>

                  {invoices.length > 0 && (
                    <button
                      type="button"
                      className="invoice-clear-filters"
                      onClick={resetFilters}
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              )}

              <div className="invoice-history-footer">
                Showing {filteredInvoices.length} of{" "}
                {invoices.length} invoices
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

export default InvoicesPage;