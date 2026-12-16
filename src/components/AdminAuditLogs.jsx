import { useState, useMemo } from "react";
import { Navigate, useSearchParams } from "react-router-dom";

import {
  ShieldCheck,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Search,
  SearchX,
  Download,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  SlidersHorizontal,
  Eye,
  X,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useAudit } from "../context/AuditContext";

import "./AdminAuditLogs.css";

const LOGS_PER_PAGE = 10;

const CATEGORY_OPTIONS = [
  { value: "all", label: "All categories" },
  { value: "authentication", label: "Authentication" },
  { value: "balance-adjustment", label: "Balance adjustments" },
  { value: "account-status", label: "Account status" },
];

const OUTCOME_OPTIONS = [
  { value: "all", label: "All outcomes" },
  { value: "success", label: "Successful" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
];

const ROLE_OPTIONS = [
  { value: "all", label: "All administrators" },
  { value: "maker", label: "Admin" },
  { value: "checker", label: "Senior Admin" },
  { value: "unknown", label: "Unverified actor" },
];

const ACTION_LABELS = {
  "admin-login": "Admin login",
  "admin-logout": "Admin logout",
  "admin-credit": "Account credit",
  "admin-debit": "Account debit",
  "admin-balance-adjustment": "Balance adjustment",
  "admin-profile-update": "Profile update",
  "admin-password-change": "Password change",
  "admin-password-reset": "Password reset",
  "admin-password-reset-request": "Password reset request",
  "admin-password-reset-verification": "Reset verification",
  "admin-password-reset-expired": "Reset expired",
  "admin-password-reset-cancelled": "Reset cancelled",
  "status-request-submitted": "Status request submitted",
  "status-request-approved": "Status request approved",
  "status-request-rejected": "Status request rejected",
};

// FORMAT ACTION LABEL

function formatAction(action) {
  return (
    ACTION_LABELS[action] ||
    String(action || "Unknown action").replaceAll("-", " ")
  );
}

// FORMAT ADMIN ROLE

function formatAdminRole(role) {
  if (role === "checker") return "Senior Admin";
  if (role === "maker") return "Admin";

  return "Unverified actor";
}

// FORMAT CATEGORY

function formatCategory(category) {
  return (
    CATEGORY_OPTIONS.find(
      (option) => option.value === category,
    )?.label || category
  );
}

// FORMAT DATE AND TIME

function formatAuditDate(timestamp) {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toLocaleString("en-NG", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

// FORMAT LOCAL DATE

function getLocalDate(timestamp) {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1,
  ).padStart(2, "0");

  const day = String(
    date.getDate(),
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// FORMAT DETAIL LABEL

function formatDetailLabel(key) {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (character) =>
      character.toUpperCase(),
    );
}

// FORMAT DETAIL VALUE

function formatDetailValue(key, value) {
  if (value === null || value === undefined) {
    return "Not available";
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  const currencyFields = [
    "amount",
    "fee",
    "total",
    "previousBalance",
    "newBalance",
  ];

  if (
    currencyFields.includes(key) &&
    typeof value === "number"
  ) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(value);
  }

  if (Array.isArray(value)) {
    return value.length
      ? value.join(", ")
      : "None";
  }

  if (typeof value === "object") {
    return (
      value.name ||
      value.username ||
      JSON.stringify(value)
    );
  }

  return String(value);
}

// PROTECT CSV CELLS

function escapeCsv(value) {
  let text = String(value ?? "");

  if (
    /^[\s]*[=+\-@]/.test(text) ||
    /^[\t\r\n]/.test(text)
  ) {
    text = `'${text}`;
  }

  return `"${text.replaceAll('"', '""')}"`;
}

// AUDIT LOG DETAILS

function AuditLogDetails({ log, onClose }) {
  return (
    <div className="audit-details">
      <div className="audit-details-header">
        <div className="audit-details-heading">
          <h2 className="audit-details-title">
            Audit record details
          </h2>

          <p className="audit-details-subtitle">
            {formatAction(log.action)}
          </p>
        </div>

        <button
          type="button"
          className="audit-details-close"
          aria-label="Close audit record details"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </div>

      <div className="audit-details-description">
        <p>{log.description}</p>
      </div>

      <dl className="audit-details-grid">
        <div className="audit-detail-item">
          <dt>Audit reference</dt>
          <dd>{log.id}</dd>
        </div>

        <div className="audit-detail-item">
          <dt>Date and time</dt>
          <dd>{formatAuditDate(log.timestamp)}</dd>
        </div>

        <div className="audit-detail-item">
          <dt>Administrator</dt>
          <dd>
            {log.admin?.name || "Unknown administrator"}
          </dd>
        </div>

        <div className="audit-detail-item">
          <dt>Administrator ID</dt>
          <dd>{log.admin?.id || "Not verified"}</dd>
        </div>

        <div className="audit-detail-item">
          <dt>Role</dt>
          <dd>{formatAdminRole(log.admin?.role)}</dd>
        </div>

        <div className="audit-detail-item">
          <dt>Category</dt>
          <dd>{formatCategory(log.category)}</dd>
        </div>

        <div className="audit-detail-item">
          <dt>Target</dt>
          <dd>{log.target?.name || "Not specified"}</dd>
        </div>

        <div className="audit-detail-item">
          <dt>Target reference</dt>
          <dd>
            {log.target?.accountNumber ||
              log.target?.id ||
              "Not specified"}
          </dd>
        </div>

        <div className="audit-detail-item">
          <dt>Outcome</dt>

          <dd>
            <span
              className={`audit-outcome audit-outcome-${log.outcome}`}
            >
              {log.outcome}
            </span>
          </dd>
        </div>
      </dl>

      {Object.keys(log.details || {}).length > 0 && (
        <section className="audit-additional-details">
          <h3 className="audit-additional-title">
            Additional information
          </h3>

          <dl className="audit-details-grid">
            {Object.entries(log.details).map(
              ([key, value]) => (
                <div
                  key={key}
                  className="audit-detail-item"
                >
                  <dt>{formatDetailLabel(key)}</dt>

                  <dd>
                    {formatDetailValue(key, value)}
                  </dd>
                </div>
              ),
            )}
          </dl>
        </section>
      )}
    </div>
  );
}

// ADMIN AUDIT LOGS PAGE

export default function AdminAuditLogs() {
  const { user } = useAuth();
  const { auditLogs } = useAudit();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const [selectedLogId, setSelectedLogId] =
    useState(null);

  const [showFilters, setShowFilters] =
    useState(false);

  // ADMINISTRATOR PERMISSIONS

  const isAdmin =
    user?.role === "admin" &&
    Boolean(user?.id) &&
    ["maker", "checker"].includes(user?.adminRole);

  const isChecker =
    isAdmin && user?.adminRole === "checker";

  // ROLE-BASED AUDIT LOG VISIBILITY

  const accessibleLogs = useMemo(() => {
    if (!isAdmin) return [];

    if (isChecker) {
      return auditLogs;
    }

    return auditLogs.filter(
      (log) => log.admin?.id === user.id,
    );
  }, [
    auditLogs,
    isAdmin,
    isChecker,
    user?.id,
  ]);

  const selectedLog =
    accessibleLogs.find(
      (log) => log.id === selectedLogId,
    ) || null;

  // URL FILTERS

  const search = searchParams.get("search") || "";

  const categoryParam =
    searchParams.get("category") || "all";

  const category = CATEGORY_OPTIONS.some(
    (option) => option.value === categoryParam,
  )
    ? categoryParam
    : "all";

  const outcomeParam =
    searchParams.get("outcome") || "all";

  const outcome = OUTCOME_OPTIONS.some(
    (option) => option.value === outcomeParam,
  )
    ? outcomeParam
    : "all";

  const roleParam =
    searchParams.get("role") || "all";

  const role =
    isChecker &&
    ROLE_OPTIONS.some(
      (option) => option.value === roleParam,
    )
      ? roleParam
      : "all";

  const startDate =
    searchParams.get("startDate") || "";

  const endDate =
    searchParams.get("endDate") || "";

  const requestedPage = Math.max(
    1,
    Number.parseInt(
      searchParams.get("page") || "1",
      10,
    ) || 1,
  );

  const invalidDateRange = Boolean(
    startDate &&
    endDate &&
    startDate > endDate,
  );

  // ACTIVE FILTER COUNT

  const activeFilterCount = [
    category !== "all",
    outcome !== "all",
    isChecker && role !== "all",
    Boolean(startDate || endDate),
  ].filter(Boolean).length;

  const hasActiveFilters =
    activeFilterCount > 0;

  // UPDATE URL FILTERS

  function updateFilters(
    updates,
    resetPage = true,
    replace = false,
  ) {
    setSelectedLogId(null);

    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous);

        Object.entries(updates).forEach(
          ([key, value]) => {
            if (
              value === "" ||
              value === "all" ||
              value === null ||
              (key === "page" && Number(value) === 1)
            ) {
              params.delete(key);
            } else {
              params.set(key, String(value));
            }
          },
        );

        if (!isChecker) {
          params.delete("role");
        }

        if (resetPage) {
          params.delete("page");
        }

        return params;
      },
      { replace },
    );
  }

  // RESET FILTERS

  function resetFilters() {
    updateFilters({
      category: "all",
      outcome: "all",
      role: "all",
      startDate: "",
      endDate: "",
      page: 1,
    });
  }

  function clearSearchAndFilters() {
    updateFilters({
      search: "",
      category: "all",
      outcome: "all",
      role: "all",
      startDate: "",
      endDate: "",
      page: 1,
    });
  }

  // SUMMARY COUNTS

  const summary = useMemo(() => {
    const today = getLocalDate(new Date());

    return {
      total: accessibleLogs.length,

      successful: accessibleLogs.filter(
        (log) => log.outcome === "success",
      ).length,

      failed: accessibleLogs.filter(
        (log) => log.outcome === "failed",
      ).length,

      today: accessibleLogs.filter(
        (log) =>
          getLocalDate(log.timestamp) === today,
      ).length,
    };
  }, [accessibleLogs]);

  // FILTER ACCESSIBLE AUDIT RECORDS

  const filteredLogs = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (invalidDateRange) return [];

    return accessibleLogs
      .filter((log) => {
        const searchableValues = [
          log.id,
          log.admin?.name,
          log.admin?.username,
          log.admin?.id,
          formatAdminRole(log.admin?.role),
          log.target?.name,
          log.target?.accountNumber,
          log.target?.id,
          log.action,
          formatAction(log.action),
          log.description,
          log.category,
          log.outcome,
          JSON.stringify(log.details || {}),
        ];

        const matchesSearch =
          !query ||
          searchableValues.some((value) =>
            String(value ?? "")
              .toLowerCase()
              .includes(query),
          );

        const matchesCategory =
          category === "all" ||
          log.category === category;

        const matchesOutcome =
          outcome === "all" ||
          log.outcome === outcome;

        const matchesRole =
          role === "all" ||
          (role === "unknown"
            ? !["maker", "checker"].includes(
                log.admin?.role,
              )
            : log.admin?.role === role);

        const logDate = getLocalDate(
          log.timestamp,
        );

        const matchesStartDate =
          !startDate || logDate >= startDate;

        const matchesEndDate =
          !endDate ||
          (logDate && logDate <= endDate);

        return (
          matchesSearch &&
          matchesCategory &&
          matchesOutcome &&
          matchesRole &&
          matchesStartDate &&
          matchesEndDate
        );
      })
      .sort(
        (first, second) =>
          new Date(second.timestamp).getTime() -
          new Date(first.timestamp).getTime(),
      );
  }, [
    accessibleLogs,
    search,
    category,
    outcome,
    role,
    startDate,
    endDate,
    invalidDateRange,
  ]);

  // PAGINATION

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredLogs.length / LOGS_PER_PAGE,
    ),
  );

  const currentPage = Math.min(
    requestedPage,
    totalPages,
  );

  const startIndex =
    (currentPage - 1) * LOGS_PER_PAGE;

  const paginatedLogs = filteredLogs.slice(
    startIndex,
    startIndex + LOGS_PER_PAGE,
  );

  function changePage(page) {
    if (page < 1 || page > totalPages) return;

    updateFilters({ page }, false);
  }

  // EXPORT ACCESSIBLE FILTERED AUDIT LOGS

  function exportAuditLogs() {
    if (!isAdmin || !filteredLogs.length) return;

    const headers = [
      "Audit Reference",
      "Timestamp",
      "Administrator",
      "Administrator ID",
      "Username",
      "Role",
      "Action",
      "Category",
      "Target",
      "Target Reference",
      "Outcome",
      "Description",
      "Additional Details",
    ];

    const rows = filteredLogs.map((log) => [
      log.id,
      log.timestamp,
      log.admin?.name,
      log.admin?.id,
      log.admin?.username,
      formatAdminRole(log.admin?.role),
      formatAction(log.action),
      formatCategory(log.category),
      log.target?.name,
      log.target?.accountNumber ||
        log.target?.id,
      log.outcome,
      log.description,
      JSON.stringify(log.details || {}),
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map(escapeCsv).join(","),
      )
      .join("\r\n");

    const blob = new Blob(
      ["\uFEFF", csv],
      {
        type: "text/csv;charset=utf-8;",
      },
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    const exportScope = isChecker
      ? "all-admins"
      : "my-activity";

    link.href = url;

    link.download = `ledgr-audit-logs-${exportScope}-${getLocalDate(
      new Date(),
    )}.csv`;

    document.body.appendChild(link);

    link.click();
    link.remove();

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  // SUMMARY CARDS

  const summaryCards = [
    {
      id: "total",
      label: "Total activities",
      value: summary.total,
      icon: Activity,
    },
    {
      id: "successful",
      label: "Successful actions",
      value: summary.successful,
      icon: CheckCircle2,
    },
    {
      id: "failed",
      label: "Failed actions",
      value: summary.failed,
      icon: AlertTriangle,
    },
    {
      id: "today",
      label: "Today's activities",
      value: summary.today,
      icon: ShieldCheck,
    },
  ];

  // PROTECT AUDIT LOGS PAGE

  if (!isAdmin) {
    return (
      <Navigate
        to="/"
        replace
      />
    );
  }

  return (
    <main
      className={`admin-audit-page ${
        isChecker
          ? "audit-checker-view"
          : "audit-maker-view"
      }`}
    >
      {/* PAGE HEADER */}

      <header className="audit-page-header">
        <div className="audit-page-heading">
          <h1 className="audit-page-title">
            Audit Logs
          </h1>

          <p className="audit-page-description">
            {isChecker
              ? "Monitor administrative activities across Ledgr."
              : "Monitor your administrative activities."}
          </p>
        </div>

        <button
          type="button"
          className="btn audit-export-button"
          onClick={exportAuditLogs}
          disabled={!filteredLogs.length}
        >
          <Download size={18} />

          <span>Export CSV</span>
        </button>
      </header>

      {/* AUDIT ACCESS INFORMATION */}

      <div className="audit-access-notice">
        <ShieldCheck
          size={19}
          className="audit-access-icon"
        />

        <div className="audit-access-content">
          <strong className="audit-access-title">
            {isChecker
              ? "Full administrative activity"
              : "Your administrative activity"}
          </strong>

          <p className="audit-access-description">
            {isChecker
              ? "You can view records from all administrators, including unverified attempts."
              : "You can only view and export your own audit records."}
          </p>
        </div>
      </div>

      {/* SUMMARY CARDS */}

      <section
        className="audit-summary-grid"
        aria-label="Audit activity summary"
      >
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              key={card.id}
              className={`audit-summary-card audit-summary-${card.id}`}
            >
              <div className="audit-summary-header">
                <span className="audit-summary-label">
                  {card.label}
                </span>

                <span className="audit-summary-icon">
                  <Icon size={20} />
                </span>
              </div>

              <strong className="audit-summary-value">
                {card.value.toLocaleString()}
              </strong>
            </article>
          );
        })}
      </section>

      {/* AUDIT RECORDS */}

      <section className="audit-records-section">
        <div className="audit-records-header">
          <div className="audit-records-heading">
            <h2 className="audit-records-title">
              Activity history
            </h2>
          </div>

          <span className="audit-records-count">
            {filteredLogs.length.toLocaleString()}{" "}
            {filteredLogs.length === 1
              ? "record"
              : "records"}
          </span>
        </div>

        {/* SEARCH AND FILTER TOOLBAR */}

        <div className="audit-toolbar">
          <div className="audit-search-wrapper">
            <Search
              size={18}
              className="audit-search-icon"
            />

            <input
              type="search"
              className="form-input audit-search-input"
              aria-label="Search audit records"
              placeholder="Search activities..."
              value={search}
              onChange={(event) =>
                updateFilters(
                  { search: event.target.value },
                  true,
                  true,
                )
              }
            />
          </div>

          <button
            type="button"
            className={`audit-filter-toggle ${
              showFilters || hasActiveFilters
                ? "audit-filter-toggle-active"
                : ""
            }`}
            aria-expanded={showFilters}
            aria-controls="audit-filter-panel"
            onClick={() =>
              setShowFilters((previous) => !previous)
            }
          >
            <SlidersHorizontal size={17} />

            <span>Filters</span>

            {hasActiveFilters && (
              <span className="audit-active-filter-count">
                {activeFilterCount}
              </span>
            )}

            <ChevronDown
              size={16}
              className={`audit-filter-chevron ${
                showFilters ? "audit-chevron-open" : ""
              }`}
            />
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              className="audit-clear-filters"
              onClick={resetFilters}
            >
              Clear filters
            </button>
          )}
        </div>

        {/* COLLAPSIBLE FILTER PANEL */}

        <div
          id="audit-filter-panel"
          className="audit-filter-panel"
          hidden={!showFilters}
        >
          <div className="audit-filters">
            <div className="audit-filter-field">
              <label
                htmlFor="audit-category"
                className="audit-date-label"
              >
                Category
              </label>

              <select
                id="audit-category"
                className="form-input audit-filter-select"
                value={category}
                onChange={(event) =>
                  updateFilters({
                    category: event.target.value,
                  })
                }
              >
                {CATEGORY_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="audit-filter-field">
              <label
                htmlFor="audit-outcome"
                className="audit-date-label"
              >
                Outcome
              </label>

              <select
                id="audit-outcome"
                className="form-input audit-filter-select"
                value={outcome}
                onChange={(event) =>
                  updateFilters({
                    outcome: event.target.value,
                  })
                }
              >
                {OUTCOME_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {isChecker && (
              <div className="audit-filter-field">
                <label
                  htmlFor="audit-role"
                  className="audit-date-label"
                >
                  Administrator
                </label>

                <select
                  id="audit-role"
                  className="form-input audit-filter-select"
                  value={role}
                  onChange={(event) =>
                    updateFilters({
                      role: event.target.value,
                    })
                  }
                >
                  {ROLE_OPTIONS.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* DATE FILTERS */}

          <div className="audit-date-filters">
            <div className="audit-date-field">
              <label
                htmlFor="audit-start-date"
                className="audit-date-label"
              >
                From
              </label>

              <input
                id="audit-start-date"
                type="date"
                className="form-input audit-date-input"
                value={startDate}
                max={endDate || undefined}
                onChange={(event) =>
                  updateFilters({
                    startDate: event.target.value,
                  })
                }
              />
            </div>

            <div className="audit-date-field">
              <label
                htmlFor="audit-end-date"
                className="audit-date-label"
              >
                To
              </label>

              <input
                id="audit-end-date"
                type="date"
                className="form-input audit-date-input"
                value={endDate}
                min={startDate || undefined}
                onChange={(event) =>
                  updateFilters({
                    endDate: event.target.value,
                  })
                }
              />
            </div>

            <button
              type="button"
              className="audit-filter-done"
              onClick={() => setShowFilters(false)}
            >
              Done
            </button>
          </div>
        </div>

        {invalidDateRange && (
          <p
            className="audit-filter-error"
            role="alert"
          >
            The start date cannot be after the end date.
          </p>
        )}

        {/* AUDIT TABLE */}

        {paginatedLogs.length > 0 ? (
          <>
            <div className="table-wrapper audit-table-wrapper">
              <table className="transaction-table audit-table">
                <thead>
                  <tr>
                    <th scope="col">Date & time</th>
                    <th scope="col">Administrator</th>
                    <th scope="col">Action</th>
                    <th scope="col">Target</th>
                    <th scope="col">Outcome</th>
                    <th scope="col">Details</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="audit-table-date">
                        {formatAuditDate(log.timestamp)}
                      </td>

                      <td>
                        <div className="audit-admin-cell">
                          <span className="audit-admin-name">
                            {log.admin?.name ||
                              "Unknown administrator"}
                          </span>

                          <span className="audit-admin-role">
                            {formatAdminRole(
                              log.admin?.role,
                            )}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div className="audit-action-cell">
                          <span className="audit-action-name">
                            {formatAction(log.action)}
                          </span>

                          <span className="audit-action-category">
                            {formatCategory(log.category)}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div className="audit-target-cell">
                          <span className="audit-target-name">
                            {log.target?.name || "—"}
                          </span>

                          {log.target?.accountNumber && (
                            <span className="audit-target-reference">
                              {log.target.accountNumber}
                            </span>
                          )}
                        </div>
                      </td>

                      <td>
                        <span
                          className={`audit-outcome audit-outcome-${log.outcome}`}
                        >
                          {log.outcome}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="audit-view-button"
                          aria-label={`View ${formatAction(
                            log.action,
                          )} record ${log.id}`}
                          aria-expanded={
                            selectedLogId === log.id
                          }
                          onClick={() =>
                            setSelectedLogId(
                              selectedLogId === log.id
                                ? null
                                : log.id,
                            )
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

            {/* PAGINATION — MULTIPLE PAGES ONLY */}

            {totalPages > 1 && (
              <div className="audit-pagination">
                <p className="audit-pagination-info">
                  Showing {startIndex + 1}–
                  {Math.min(
                    startIndex + LOGS_PER_PAGE,
                    filteredLogs.length,
                  )}{" "}
                  of {filteredLogs.length} records
                </p>

                <div className="audit-pagination-controls">
                  <button
                    type="button"
                    className="audit-pagination-button"
                    aria-label="Previous page"
                    disabled={currentPage === 1}
                    onClick={() =>
                      changePage(currentPage - 1)
                    }
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <span className="audit-page-number">
                    {currentPage} of {totalPages}
                  </span>

                  <button
                    type="button"
                    className="audit-pagination-button"
                    aria-label="Next page"
                    disabled={currentPage === totalPages}
                    onClick={() =>
                      changePage(currentPage + 1)
                    }
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="audit-empty-state">
            <div className="audit-empty-icon">
              {accessibleLogs.length ? (
                <SearchX size={30} />
              ) : (
                <ShieldCheck size={30} />
              )}
            </div>

            <h3 className="audit-empty-title">
              {accessibleLogs.length
                ? "No matching records"
                : "No audit records yet"}
            </h3>

            <p className="audit-empty-description">
              {accessibleLogs.length
                ? "Try adjusting your search or filters."
                : isChecker
                  ? "Administrative activities will appear here as they occur."
                  : "Your administrative activities will appear here as they occur."}
            </p>

            {(search || hasActiveFilters) && (
              <button
                type="button"
                className="btn audit-empty-reset"
                onClick={clearSearchAndFilters}
              >
                Clear search and filters
              </button>
            )}
          </div>
        )}
      </section>

      {/* SELECTED AUDIT RECORD */}

      {selectedLog && (
        <AuditLogDetails
          log={selectedLog}
          onClose={() => setSelectedLogId(null)}
        />
      )}

      <footer className="audit-page-footer">
        <ShieldCheck size={15} />

        <p>
          Audit records are read-only within Ledgr.
          This demonstration stores records locally
          in your browser.
        </p>
      </footer>
    </main>
  );
}