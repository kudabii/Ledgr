import { useSearchParams } from "react-router-dom";
import {
  ArrowLeftRight,
  Wallet,
  ArrowDownLeft,
  TrendingUp,
} from "lucide-react";

import { useAccounts } from "../context/AccountsContext";

import {
  getAnalyticsTransactions,
  getAnalyticsSummary,
  getTransactionBreakdown,
  getDailyTransactionActivity,
  getAccountTypeActivity,
} from "../utils/analyticsUtils";

import { formatCurrency } from "../utils/transactionUtils";

import DashboardHeader from "../components/DashboardHeader";
import DateRangeFilter from "../components/DateRangeFilter";
import TransactionVolumeChart from "../components/TransactionVolumeChart";
import RevenueTrendChart from "../components/RevenueTrendChart";
import AccountActivityChart from "../components/AccountActivityChart";
import TransactionBreakdownChart from "../components/TransactionBreakdownChart";

import "./AdminAnalytics.css";

export default function AdminAnalytics() {
  const { accounts } = useAccounts();

  // URL DATE FILTERS

  const [searchParams, setSearchParams] = useSearchParams();

  const period = searchParams.get("period") || "7";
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
          (key === "period" && value === "7")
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
    updateFilters({ period: value });
  }

  function setStartDate(value) {
    updateFilters({ startDate: value });
  }

  function setEndDate(value) {
    updateFilters({ endDate: value });
  }

  // GET FILTERED TRANSACTIONS

  const transactions = getAnalyticsTransactions(
    accounts,
    period,
    startDate,
    endDate,
  );

  // CALCULATE ANALYTICS DATA

  const summary = getAnalyticsSummary(transactions);

  const dailyActivity = getDailyTransactionActivity(
    transactions,
    period,
    startDate,
    endDate,
  );

  const transactionBreakdown =
    getTransactionBreakdown(transactions);

  const accountActivity = getAccountTypeActivity(
    transactions,
    accounts,
  );

  // VALIDATE CUSTOM DATE RANGE

  const isIncompleteRange =
    period === "custom" &&
    (!startDate || !endDate || startDate > endDate);

  // SUMMARY CARDS

  const summaryCards = [
    {
      id: "transaction-volume",
      label: "Transaction Volume",
      value: formatCurrency(summary.totalVolume),
      icon: Wallet,
    },
    {
      id: "transaction-count",
      label: "Total Transactions",
      value: summary.totalTransactions.toLocaleString("en-NG"),
      icon: ArrowLeftRight,
    },
    {
      id: "total-deposits",
      label: "Total Deposits",
      value: formatCurrency(summary.totalDeposits),
      icon: ArrowDownLeft,
    },
    {
      id: "fee-revenue",
      label: "Fee Revenue",
      value: formatCurrency(summary.totalRevenue),
      icon: TrendingUp,
    },
  ];

  return (
    <main className="admin-analytics-page">
      <DashboardHeader
        title="Analytics"
        description="Monitor your banking performance and financial activity."
      />

      <section className="analytics-filters">
        <div className="analytics-filter-heading">
          <h2 className="section-title">
            Performance Overview
          </h2>

          <p className="section-description">
            Explore financial activity over a selected period.
          </p>
        </div>

        <DateRangeFilter
          period={period}
          onPeriodChange={setPeriod}
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
        />
      </section>

      {/* SUMMARY CARDS */}

      <section
        className="analytics-summary"
        aria-label="Financial summary"
      >
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              key={card.id}
              className={`analytics-summary-card analytics-card-${card.id}`}
            >
              <div className="analytics-card-header">
                <span className="analytics-card-label">
                  {card.label}
                </span>

                <Icon
                  size={20}
                  className="analytics-card-icon"
                  aria-hidden="true"
                />
              </div>

              <h2 className="analytics-card-value">
                {isIncompleteRange ? "—" : card.value}
              </h2>
            </article>
          );
        })}
      </section>

      {/* ANALYTICS REPORTS */}

      {isIncompleteRange ? (
        <div
          className="analytics-incomplete-range"
          role="status"
        >
          <p className="analytics-empty-message">
            Select a valid start and end date to view analytics.
          </p>
        </div>
      ) : (
        <section
          className="analytics-charts"
          aria-label="Financial analytics"
        >
          <TransactionVolumeChart data={dailyActivity} />

          <RevenueTrendChart data={dailyActivity} />

          <AccountActivityChart data={accountActivity} />

          <TransactionBreakdownChart
            data={transactionBreakdown}
          />
        </section>
      )}
    </main>
  );
}