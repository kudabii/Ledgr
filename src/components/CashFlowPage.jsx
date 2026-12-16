import { useSearchParams } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  ArrowLeftRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useAccounts } from "../context/AccountsContext";

import {
  filterCashFlowTransactions,
  calculateCashFlow,
} from "../utils/cashFlow";

import DashboardHeader from "./DashboardHeader";
import CashFlowChart from "./CashFlowChart";

import "./CashFlowPage.css";

const periods = [
  { label: "Today", value: "today" },
  { label: "Last 7 days", value: "7days" },
  { label: "Last 30 days", value: "30days" },
  { label: "All time", value: "all" },
];

const validPeriods = periods.map((item) => item.value);

// FORMAT CURRENCY

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(amount);
}

// CASH FLOW PAGE

function CashFlowPage() {
  const { user } = useAuth();
  const { getAccount } = useAccounts();

  const [searchParams, setSearchParams] = useSearchParams();

  // URL PERIOD FILTER

  const periodParam = searchParams.get("period");

  const period = validPeriods.includes(periodParam)
    ? periodParam
    : "30days";

  function setPeriod(value) {
    if (!validPeriods.includes(value)) return;

    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);

      params.set("period", value);

      return params;
    });
  }

  const account = getAccount(user?.accountNumber);

  const transactions = account?.transactions ?? [];

  // FILTER TRANSACTIONS

  const filteredTransactions =
    filterCashFlowTransactions(transactions, period);

  // CALCULATE CASH FLOW

  const {
    inflow,
    outflow,
    netCashFlow,
    creditCount,
    debitCount,
    transactionCount,
  } = calculateCashFlow(filteredTransactions);

  const summaryCards = [
    {
      label: "Total inflow",
      amount: inflow,
      description: `${creditCount} incoming transactions`,
      icon: ArrowDownLeft,
      type: "inflow",
    },
    {
      label: "Total outflow",
      amount: outflow,
      description: `${debitCount} outgoing transactions`,
      icon: ArrowUpRight,
      type: "outflow",
    },
    {
      label: "Net cash flow",
      amount: netCashFlow,
      description:
        netCashFlow > 0
          ? "Positive cash flow"
          : netCashFlow < 0
            ? "Negative cash flow"
            : "Balanced cash flow",
      icon: Wallet,
      type: "net",
    },
  ];

  return (
    <main className="cash-flow-page">
      <DashboardHeader
        title="Cash Flow Analytics"
        description="Monitor your business income, expenses and cash movement."
      />

      {/* DATE FILTER */}

      <div className="cash-flow-toolbar">
        <div className="cash-flow-period-filter">
          {periods.map((item) => (
            <button
              key={item.value}
              type="button"
              className={`cash-flow-period-button ${
                period === item.value ? "active" : ""
              }`}
              aria-pressed={period === item.value}
              onClick={() => setPeriod(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* SUMMARY CARDS */}

      <section
        className="cash-flow-summary-grid"
        aria-label="Cash flow summary"
      >
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              key={card.type}
              className={`cash-flow-summary-card cash-flow-card-${card.type}`}
            >
              <div className="cash-flow-card-header">
                <span className="cash-flow-card-label">
                  {card.label}
                </span>

                <span className="cash-flow-card-icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
              </div>

              <h2
                className={`cash-flow-card-amount ${
                  card.type === "net" && card.amount < 0
                    ? "cash-flow-negative"
                    : ""
                }`}
              >
                {formatCurrency(card.amount)}
              </h2>

              <p className="cash-flow-card-description">
                {card.description}
              </p>
            </article>
          );
        })}
      </section>

      {/* CASH FLOW CHART */}

      <CashFlowChart transactions={filteredTransactions} />

      {/* TRANSACTION BREAKDOWN */}

      <section className="cash-flow-breakdown">
        <div className="cash-flow-section-header">
          <h2 className="cash-flow-section-title">
            Transaction breakdown
          </h2>

          <ArrowLeftRight size={20} aria-hidden="true" />
        </div>

        <div className="cash-flow-breakdown-grid">
          <div className="cash-flow-breakdown-item">
            <span>Total transactions</span>
            <strong>{transactionCount}</strong>
          </div>

          <div className="cash-flow-breakdown-item">
            <span>Incoming transactions</span>
            <strong>{creditCount}</strong>
          </div>

          <div className="cash-flow-breakdown-item">
            <span>Outgoing transactions</span>
            <strong>{debitCount}</strong>
          </div>
        </div>
      </section>
    </main>
  );
}

export default CashFlowPage;