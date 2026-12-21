import Skeleton from "./Skeleton";
import DashboardHeader from "./DashboardHeader";

import "./AdminAnalytics.css";
import "./AdminApprovals.css";
import "./AdminAuditLogs.css";
import "./AdminTransactions.css";
import "./InvoicesPage.css";
import "./BulkPaymentsPage.css";
import "./DashboardRouteSkeletons.css";

// SHARED SKELETON ELEMENTS

function Heading({ width = "180px", description = true }) {
  return (
    <div className="route-skeleton-heading">
      <Skeleton width={width} height="20px" />
      {description && <Skeleton width="280px" height="13px" />}
    </div>
  );
}

function Field({ width = "100%", height = "44px" }) {
  return <Skeleton width={width} height={height} radius="10px" />;
}

function Pagination() {
  return (
    <div className="route-skeleton-pagination">
      <Skeleton width="150px" height="14px" />
      <div className="route-skeleton-pagination-controls">
        <Field width="70px" height="34px" />
        <Skeleton width="48px" height="14px" />
        <Field width="70px" height="34px" />
      </div>
    </div>
  );
}

function SummaryCards({
  gridClass,
  cardClass,
  headerClass,
  count = 4,
  amountHeight = "30px",
  firstClass = "",
}) {
  return (
    <section className={gridClass} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <article
          key={index}
          className={`${cardClass}${index === 0 && firstClass ? ` ${firstClass}` : ""}`}
        >
          <div className={headerClass}>
            <Skeleton width="58%" height="14px" />
            <Skeleton width="36px" height="36px" radius="10px" />
          </div>
          <Skeleton width={index === 0 ? "78%" : "65%"} height={amountHeight} />
        </article>
      ))}
    </section>
  );
}

function HistoryTable({
  tableClass,
  wrapperClass = "",
  columns,
  rows = 5,
  doubleLineColumns = [],
  statusColumn,
  actionColumn,
}) {
  return (
    <div className={`table-wrapper route-skeleton-table-wrapper ${wrapperClass}`}>
      <table className={`${tableClass} route-skeleton-table`} aria-hidden="true">
        <thead>
          <tr>
            {Array.from({ length: columns }, (_, column) => (
              <th key={column}>
                <Skeleton width="72%" height="13px" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, row) => (
            <tr key={row}>
              {Array.from({ length: columns }, (_, column) => (
                <td key={column}>
                  {column === actionColumn ? (
                    <Skeleton width="32px" height="32px" radius="8px" />
                  ) : column === statusColumn ? (
                    <Skeleton width="64px" height="24px" radius="20px" />
                  ) : doubleLineColumns.includes(column) ? (
                    <div className="route-skeleton-cell-lines">
                      <Skeleton width="85%" height="14px" />
                      <Skeleton width="60%" height="11px" />
                    </div>
                  ) : (
                    <Skeleton width={column === 0 ? "85%" : "75%"} height="14px" />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ADMIN ANALYTICS

export function AdminAnalyticsSkeleton() {
  return (
    <main className="admin-analytics-page route-skeleton" aria-busy="true" aria-label="Loading analytics">
      <DashboardHeader
        title="Analytics"
        description="Monitor your banking performance and financial activity."
      />

      <section className="analytics-filters">
        <div className="analytics-filter-heading">
          <Heading width="180px" />
        </div>
        <Field width="180px" />
      </section>

      <SummaryCards
        gridClass="analytics-summary"
        cardClass="analytics-summary-card"
        headerClass="analytics-card-header"
      />

      <section className="analytics-charts" aria-hidden="true">
        <article className="analytics-chart-card transaction-volume-chart">
          <div className="analytics-chart-header transaction-activity-header">
            <Heading width="180px" />
            <Field width="130px" />
          </div>
          <div className="route-skeleton-chart">
            {[42, 67, 48, 82, 56, 90, 68, 54, 77, 49, 86, 61].map((height, index) => (
              <Skeleton key={index} width="100%" height={`${height}%`} radius="5px" />
            ))}
          </div>
        </article>

        <article className="analytics-chart-card revenue-trend-chart">
          <Heading width="150px" />
          <Skeleton width="135px" height="30px" />
          <Skeleton height="210px" radius="10px" />
        </article>

        <article className="analytics-chart-card account-activity-chart">
          <div className="analytics-chart-header account-activity-header">
            <Heading width="150px" />
            <Field width="120px" />
          </div>
          <Skeleton width="100px" height="28px" />
          <div className="route-skeleton-activity">
            {[78, 58, 44, 32].map((width) => (
              <div className="route-skeleton-heading" key={width}>
                <div className="route-skeleton-between">
                  <Skeleton width="42%" height="13px" />
                  <Skeleton width="23%" height="13px" />
                </div>
                <Skeleton width={`${width}%`} height="9px" radius="20px" />
              </div>
            ))}
          </div>
        </article>

        <article className="analytics-chart-card transaction-breakdown-card">
          <Heading width="190px" />
          <HistoryTable tableClass="analytics-breakdown-table" columns={5} rows={4} />
        </article>
      </section>
    </main>
  );
}

// ADMIN APPROVALS

export function AdminApprovalsSkeleton() {
  return (
    <main className="admin-approvals-page route-skeleton" aria-busy="true" aria-label="Loading approvals">
      <DashboardHeader
        title="Approvals"
        description="Review account restriction requests and manage approval decisions."
      />

      <SummaryCards
        gridClass="approval-summary-grid"
        cardClass="approval-summary-card"
        headerClass="approval-summary-header"
      />

      <section className="approval-requests-section">
        <div className="approval-requests-header">
          <Heading width="160px" />
          <Skeleton width="80px" height="14px" />
        </div>

        <div className="approval-filters">
          <Field />
          <Field />
        </div>

        <div className="route-skeleton-approval-list" aria-hidden="true">
          {Array.from({ length: 2 }, (_, index) => (
            <article className="approval-request-card" key={index}>
              <div className="approval-card-header">
                <div className="approval-card-heading">
                  <Skeleton width="40px" height="40px" radius="10px" />
                  <div className="route-skeleton-heading">
                    <Skeleton width="130px" height="16px" />
                    <Skeleton width="90px" height="12px" />
                  </div>
                </div>
                <Skeleton width="70px" height="24px" radius="20px" />
              </div>

              <div className="approval-card-details">
                {Array.from({ length: 4 }, (_, field) => (
                  <div className="route-skeleton-heading" key={field}>
                    <Skeleton width="75px" height="12px" />
                    <Skeleton width="80%" height="15px" />
                  </div>
                ))}
              </div>

              <div className="route-skeleton-between">
                <Skeleton width="42%" height="24px" radius="8px" />
                <Skeleton width="42%" height="24px" radius="8px" />
              </div>
              <Skeleton height="52px" radius="8px" />

              <div className="approval-card-actions">
                <Field height="40px" />
                <Field height="40px" />
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

// ADMIN AUDIT LOGS

export function AdminAuditLogsSkeleton() {
  return (
    <main className="admin-audit-page route-skeleton" aria-busy="true" aria-label="Loading audit logs">
      <header className="audit-page-header">
        <div className="audit-page-heading">
          <h1 className="audit-page-title">Audit Logs</h1>
          <p className="audit-page-description">Monitor activity across Ledgr.</p>
        </div>
        <Field width="122px" height="42px" />
      </header>

      <div className="audit-access-notice">
        <Skeleton width="20px" height="20px" radius="5px" />
        <div className="route-skeleton-heading">
          <Skeleton width="200px" height="14px" />
          <Skeleton width="420px" height="13px" />
        </div>
      </div>

      <SummaryCards
        gridClass="audit-summary-grid"
        cardClass="audit-summary-card"
        headerClass="audit-summary-header"
        amountHeight="28px"
      />

      <section className="audit-records-section">
        <div className="audit-records-header">
          <Heading width="140px" description={false} />
          <Skeleton width="75px" height="14px" />
        </div>

        <div className="audit-toolbar">
          <div className="audit-search-wrapper"><Field /></div>
          <div className="audit-toolbar-filters">
            <Field width="145px" />
            <Field width="125px" />
          </div>
        </div>

        <HistoryTable
          wrapperClass="audit-table-wrapper"
          tableClass="transaction-table audit-table"
          columns={6}
          doubleLineColumns={[1, 2, 3]}
          statusColumn={4}
          actionColumn={5}
        />
        <Pagination />
      </section>
    </main>
  );
}

// BUSINESS INVOICES

export function InvoicesPageSkeleton() {
  return (
    <main className="invoices-page route-skeleton" aria-busy="true" aria-label="Loading invoices">
      <DashboardHeader
        title="Invoices"
        description="Create, manage and track your business invoices."
      />

      <div className="invoices-page-content">
        <SummaryCards
          gridClass="invoice-summary-grid"
          cardClass="invoice-summary-card"
          headerClass="invoice-summary-header"
          firstClass="invoice-summary-total"
          amountHeight="26px"
        />

        <section className="invoice-history">
          <div className="invoice-history-header">
            <Heading width="125px" />
            <Field width="140px" height="42px" />
          </div>

          <div className="invoice-toolbar">
            <Field width="320px" />
            <Field width="160px" />
          </div>

          <HistoryTable
            wrapperClass="invoice-table-wrapper"
            tableClass="invoice-table"
            columns={7}
            doubleLineColumns={[1]}
            statusColumn={5}
            actionColumn={6}
          />

          <div className="invoice-history-footer">
            <Skeleton width="120px" height="13px" />
          </div>
        </section>
      </div>
    </main>
  );
}

// BUSINESS BULK PAYMENTS

export function BulkPaymentsPageSkeleton() {
  return (
    <main className="bulk-payments-page route-skeleton" aria-busy="true" aria-label="Loading bulk payments">
      <DashboardHeader
        title="Bulk Payments"
        description="Pay multiple recipients and manage your payment batches."
      />

      <div className="bulk-payments-content">
        <section className="bulk-payments-summary" aria-hidden="true">
          {Array.from({ length: 3 }, (_, index) => (
            <article key={index} className="bulk-summary-card">
              <Skeleton width="44px" height="44px" radius="12px" />
              <div className="bulk-summary-details route-skeleton-flex">
                <Skeleton width="65%" height="13px" />
                <Skeleton width="85%" height="26px" />
              </div>
            </article>
          ))}
        </section>

        <section className="bulk-payments-history">
          <div className="bulk-history-header">
            <Heading width="150px" />
            <Field width="145px" height="42px" />
          </div>

          <HistoryTable
            wrapperClass="bulk-table-wrapper"
            tableClass="bulk-payments-table"
            columns={6}
            rows={5}
            statusColumn={4}
            actionColumn={5}
          />
        </section>
      </div>
    </main>
  );
}

// ADMIN TRANSACTIONS

export function AdminTransactionsSkeleton() {
  return (
    <main className="admin-transactions-page route-skeleton" aria-busy="true" aria-label="Loading admin transactions">
      <DashboardHeader
        title="Transactions"
        description="Monitor transactions across all customer accounts."
      />

      <section className="admin-transaction-management">
        <div className="admin-transaction-header">
          <Heading width="190px" />
          <Skeleton width="100px" height="14px" />
        </div>

        <div className="admin-transaction-filters">
          <div className="admin-transaction-search-wrapper"><Field /></div>
          <div className="transaction-type-filter"><Field /></div>
          <div className="transaction-date-filter"><Field /></div>
          <div className="transaction-reset-filters"><Field /></div>
        </div>

        <div className="admin-transaction-results">
          <HistoryTable
            tableClass="admin-transaction-table"
            columns={8}
            rows={7}
            doubleLineColumns={[1]}
            statusColumn={6}
            actionColumn={7}
          />
          <Pagination />
        </div>
      </section>
    </main>
  );
}

// INDIVIDUAL AND BUSINESS TRANSACTION HISTORY

export function CustomerTransactionsSkeleton() {
  return (
    <main className="transactions-page route-skeleton" aria-busy="true" aria-label="Loading transaction history">
      <header className="transactions-page-header">
        <Skeleton width="145px" height="18px" />
      </header>

      <section className="transaction-history">
        <div className="transaction-history-header">
          <Heading width="175px" />
        </div>

        <div className="transaction-history-controls">
          <div className="transaction-history-filters">
            <div className="transaction-search"><Field /></div>
            <div className="transaction-type-filter"><Field /></div>
            <div className="transaction-date-filters">
              {Array.from({ length: 2 }, (_, index) => (
                <div className="transaction-date-filter-group" key={index}>
                  <Skeleton width="65px" height="12px" />
                  <Field />
                </div>
              ))}
            </div>
          </div>

          <div className="transaction-filter-summary">
            <Skeleton width="135px" height="14px" />
            <Field width="90px" height="34px" />
          </div>
        </div>

        <div className="transaction-history-results">
          <HistoryTable
            tableClass="transaction-table"
            columns={6}
            rows={7}
            doubleLineColumns={[1]}
            statusColumn={5}
          />
          <Pagination />
        </div>
      </section>
    </main>
  );
}
