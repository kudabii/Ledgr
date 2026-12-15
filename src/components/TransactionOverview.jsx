import { useSearchParams } from "react-router-dom";
import Dropdown from "./Dropdown";
import "./TransactionOverview.css";

const currencyFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
});

const compactFormatter = new Intl.NumberFormat("en-NG", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const periodOptions = [
  { value: 3, label: "Last 3 months" },
  { value: 6, label: "Last 6 months" },
  { value: 12, label: "Last 12 months" },
];

function TransactionOverview({ transactions = [] }) {
  // URL PERIOD FILTER

  const [searchParams, setSearchParams] = useSearchParams();

  const periodParam = Number(searchParams.get("overviewPeriod"));

  const period = periodOptions.some(
    (option) => option.value === periodParam,
  )
    ? periodParam
    : 6;

  function setPeriod(value) {
    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);

      if (Number(value) === 6) {
        params.delete("overviewPeriod");
      } else {
        params.set("overviewPeriod", String(value));
      }

      return params;
    });
  }

  const now = new Date();

  const startDate = new Date(
    now.getFullYear(),
    now.getMonth() - period + 1,
    1,
  );

  // FILTER TRANSACTIONS BY PERIOD

  const filteredTransactions = transactions.filter((transaction) => {
    const date = new Date(transaction.date);

    return date >= startDate && date <= now;
  });

  // CALCULATE INCOME AND EXPENSES

  const { income, expenses } = filteredTransactions.reduce(
    (totals, transaction) => {
      const amount = Number(transaction.total ?? transaction.amount);

      if (!Number.isFinite(amount) || amount < 0) {
        return totals;
      }

      if (transaction.type === "credit") {
        totals.income += amount;
      }

      if (transaction.type === "debit") {
        totals.expenses += amount;
      }

      return totals;
    },
    { income: 0, expenses: 0 },
  );

  const totalActivity = income + expenses;

  const incomePercentage =
    totalActivity > 0 ? (income / totalActivity) * 100 : 0;

  const expensePercentage =
    totalActivity > 0 ? (expenses / totalActivity) * 100 : 0;

  return (
    <section className="transaction-overview">
      <header className="transaction-overview-header">
        <h2 className="transaction-overview-title">
          Transaction overview
        </h2>

        <Dropdown
          options={periodOptions}
          value={period}
          onChange={setPeriod}
          className="transaction-overview-dropdown"
          ariaLabel="Transaction overview period"
        />
      </header>

      <div className="transaction-overview-body">
        <div
          className={`transaction-donut ${
            totalActivity === 0 ? "transaction-donut-empty" : ""
          }`}
          style={{
            "--income-percentage": `${incomePercentage}%`,
          }}
          role="img"
          aria-label={`Money in ${incomePercentage.toFixed(1)}%, money out ${expensePercentage.toFixed(1)}%`}
        >
          <div className="transaction-donut-center">
            <span className="transaction-donut-label">
              Total activity
            </span>

            <strong className="transaction-donut-value">
              ₦{compactFormatter.format(totalActivity)}
            </strong>
          </div>
        </div>

        <div className="transaction-overview-summary">
          <div className="transaction-overview-stat">
            <span className="transaction-overview-stat-label">
              <span className="overview-indicator overview-indicator-income" />
              Money in
            </span>

            <strong className="transaction-overview-stat-value">
              {currencyFormatter.format(income)}
            </strong>

            <span className="transaction-overview-percentage">
              {incomePercentage.toFixed(1)}% of activity
            </span>
          </div>

          <div className="transaction-overview-stat">
            <span className="transaction-overview-stat-label">
              <span className="overview-indicator overview-indicator-expenses" />
              Money out
            </span>

            <strong className="transaction-overview-stat-value">
              {currencyFormatter.format(expenses)}
            </strong>

            <span className="transaction-overview-percentage">
              {expensePercentage.toFixed(1)}% of activity
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TransactionOverview;