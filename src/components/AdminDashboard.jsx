import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Users, Wallet, ShieldCheck, ArrowLeftRight } from "lucide-react";

import { useAccounts } from "../context/AccountsContext";
import { useApprovals } from "../context/ApprovalsContext";
import { formatCurrency } from "../utils/transactionUtils";
import {
  getAnalyticsTransactions,
  getAnalyticsSummary,
  getDailyTransactionActivity,
} from "../utils/analyticsUtils";

import DashboardHeader from "./DashboardHeader";
import CustomerTable from "./CustomerTable";
import AdminBalanceModal from "./AdminBalanceModal";
import DateRangeFilter from "./DateRangeFilter";
import Toast from "./Toast";
import TransactionVolumeChart from "./TransactionVolumeChart";
import RevenueTrendChart from "./RevenueTrendChart";

import "./AdminDashboard.css";

const DEFAULT_PERIOD = "7";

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

// TIME-BASED GREETING

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";

  return "Good evening";
}

function AdminDashboard() {
  const { accounts } = useAccounts();
  const { submitStatusRequest } = useApprovals();

  const [selectedAccount, setSelectedAccount] = useState("");
  const [operation, setOperation] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  // URL DATE RANGE FILTERS

  const [searchParams, setSearchParams] = useSearchParams();

  const periodParam = searchParams.get("period");

  const period = VALID_PERIODS.includes(periodParam)
    ? periodParam
    : DEFAULT_PERIOD;

  const startDate = searchParams.get("startDate") || "";
  const endDate = searchParams.get("endDate") || "";

  // UPDATE URL FILTERS

  function updateFilters(updates) {
    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);

      Object.entries(updates).forEach(([key, value]) => {
        if (
          value === "" ||
          value == null ||
          (key === "period" && value === DEFAULT_PERIOD)
        ) {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });

      return params;
    });
  }

  function setPeriod(value) {
    updateFilters({ period: value, startDate: "", endDate: "" });
  }

  function setDateRange(startDate, endDate) {
    updateFilters({ period: "custom", startDate, endDate });
  }

  // ACCOUNT STATISTICS

  const totalCustomers = accounts.length;

  const activeAccounts = accounts.filter(
    (account) => account.status === "active",
  ).length;

  const frozenAccounts = accounts.filter(
    (account) => account.status === "frozen",
  ).length;

  const suspendedAccounts = accounts.filter(
    (account) => account.status === "suspended",
  ).length;

  const individualAccounts = accounts.filter(
    (account) => account.type === "individual",
  ).length;

  const businessAccounts = accounts.filter(
    (account) => account.type === "business",
  ).length;

  // TRANSACTION STATISTICS

  const isIncompleteRange =
    period === "custom" && (!startDate || !endDate || startDate > endDate);

  const transactions = getAnalyticsTransactions(
    accounts,
    period,
    startDate,
    endDate,
  );

  const {
    totalTransactions: transactionCount,
    totalVolume: transactionVolume,
  } = getAnalyticsSummary(transactions);

  const dailyActivity = isIncompleteRange
    ? []
    : getDailyTransactionActivity(
        transactions,
        period,
        startDate,
        endDate,
      );

  // PRESERVE THE DATE AND METRIC FILTERS WHEN OPENING ANALYTICS

  const analyticsParams = new URLSearchParams();

  if (period !== DEFAULT_PERIOD) {
    analyticsParams.set("period", period);
  }

  if (period === "custom") {
    if (startDate) analyticsParams.set("startDate", startDate);
    if (endDate) analyticsParams.set("endDate", endDate);
  }

  if (searchParams.get("volumeMetric") === "count") {
    analyticsParams.set("volumeMetric", "count");
  }

  const analyticsQuery = analyticsParams.toString();

  // SUMMARY CARDS

  const summaryCards = [
    {
      id: "customers",
      label: "Total Customers",
      value: totalCustomers,
      icon: Users,
    },
    {
      id: "active",
      label: "Active Accounts",
      value: activeAccounts,
      icon: ShieldCheck,
    },
    {
      id: "daily-transactions",
      label: period === "today" ? "Daily Transactions" : "Total Transactions",
      value: isIncompleteRange ? "—" : transactionCount,
      icon: ArrowLeftRight,
    },
    {
      id: "daily-volume",
      label:
        period === "today" ? "Daily Transaction Volume" : "Transaction Volume",
      value: isIncompleteRange ? "—" : formatCurrency(transactionVolume),
      icon: Wallet,
    },
  ];

  // ACCOUNT DISTRIBUTION

  const accountDistribution = [
    {
      type: "individual",
      label: "Individual Accounts",
      count: individualAccounts,
    },
    {
      type: "business",
      label: "Business Accounts",
      count: businessAccounts,
    },
  ];

  // ACCOUNT STATUSES

  const accountStatuses = [
    {
      status: "active",
      label: "Active",
      count: activeAccounts,
    },
    {
      status: "frozen",
      label: "Frozen",
      count: frozenAccounts,
    },
    {
      status: "suspended",
      label: "Suspended",
      count: suspendedAccounts,
    },
  ];

  // CUSTOMER PREVIEW

  const previewCustomers = accounts.slice(0, 5);

  const selectedCustomer = accounts.find(
    (account) => account.accountNumber === selectedAccount,
  );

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

  function handleStatusUpdate(accountNumber, status, details = {}) {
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
    <main className="admin-dashboard">
      {/* DASHBOARD HEADING AND DATE FILTER */}

      <div className="admin-dashboard-toolbar">
        <DashboardHeader
          title={`${getGreeting()}, Admin.`}
          description="Monitor banking activity and financial performance."
        />

        <DateRangeFilter
          period={period}
          onPeriodChange={setPeriod}
          startDate={startDate}
          endDate={endDate}
          onRangeChange={setDateRange}
        />
      </div>

      {/* FINANCIAL ANALYTICS — FIRST ON THE OVERVIEW */}

      {isIncompleteRange ? (
        <section
          className="admin-overview-charts admin-overview-charts-incomplete"
          aria-label="Financial activity"
        >
          <div className="analytics-chart-card analytics-incomplete-range" role="status">
            <p className="analytics-empty-message">
              Select a valid start and end date to view analytics.
            </p>
          </div>
        </section>
      ) : (
        <section
          className="admin-overview-charts"
          aria-label="Financial activity"
        >
          <TransactionVolumeChart
            data={dailyActivity}
            variant="overview"
          />

          <RevenueTrendChart
            data={dailyActivity}
            variant="overview"
          />
        </section>
      )}

      <div className="admin-overview-summary-heading">
        <h2 className="section-title">
          Account &amp; transaction overview
        </h2>

        <Link
          className="admin-overview-analytics-link"
          to={{
            pathname: "/admin/dashboard/analytics",
            search: analyticsQuery ? `?${analyticsQuery}` : "",
          }}
        >
          View full analytics
          <span aria-hidden="true">→</span>
        </Link>
      </div>

      {/* SUMMARY CARDS */}

      <section className="admin-summary" aria-label="Banking statistics">
        {summaryCards.map(({ id, label, value, icon: Icon }) => (
          <article key={id} className={`admin-summary-card summary-card-${id}`}>
            <div className="summary-card-header">
              <span className="summary-card-label">{label}</span>

              <Icon
                size={20}
                className="summary-card-icon"
                aria-hidden="true"
              />
            </div>

            <h2 className="summary-card-value">{value}</h2>
          </article>
        ))}
      </section>

      {/* ACCOUNT OVERVIEW */}

      <div className="admin-overview">
        <section className="admin-account-overview">
          <div className="admin-section-header">
            <h2 className="section-title">Account Distribution</h2>

            <p className="section-description">
              Breakdown of individual and business accounts.
            </p>
          </div>

          <div className="account-distribution">
            {accountDistribution.map(({ type, label, count }) => {
              const percentage = totalCustomers
                ? (count / totalCustomers) * 100
                : 0;

              return (
                <div key={type} className="distribution-item">
                  <div className="distribution-header">
                    <span className="distribution-label">{label}</span>

                    <span className="distribution-count">
                      {count} ({percentage.toFixed(1)}%)
                    </span>
                  </div>

                  <div
                    className="distribution-track"
                    role="progressbar"
                    aria-label={label}
                    aria-valuenow={percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className={`distribution-fill distribution-${type}`}
                      style={{
                        width: `${percentage}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ACCOUNT STATUS */}

        <section className="admin-status-overview">
          <div className="admin-section-header">
            <h2 className="section-title">Account Status</h2>

            <p className="section-description">
              Current status of all customer accounts.
            </p>
          </div>

          <div className="account-status-summary">
            {accountStatuses.map(({ status, label, count }) => (
              <div key={status} className="status-summary-item">
                <div className="status-summary-label">
                  <span className={`status-indicator indicator-${status}`} />

                  <span className="status-summary-name">{label}</span>
                </div>

                <span className="status-summary-count">{count}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* CUSTOMER ACCOUNTS PREVIEW */}

      <section className="admin-customer-preview">
        <div className="admin-customer-preview-header">
          <div className="admin-customer-preview-heading">
            <h2 className="section-title">Customer Accounts</h2>

            <p className="section-description">
              View and manage customer accounts.
            </p>
          </div>

          <Link
            to="/admin/dashboard/customers"
            className="admin-view-customers"
          >
            View all customers
          </Link>
        </div>

        <CustomerTable
          customers={previewCustomers}
          onBalanceUpdate={openBalanceModal}
          onStatusUpdate={handleStatusUpdate}
        />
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

export default AdminDashboard;
