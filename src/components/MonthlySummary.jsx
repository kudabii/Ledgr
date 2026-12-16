import { formatCurrency } from "../utils/transactionUtils";

import "./MonthlySummary.css";

function SummaryAmount({
  amount,
  className = "",
  showSign = false,
}) {
  const formattedAmount = formatCurrency(Math.abs(amount))
    .replace("₦", "")
    .trim();

  const sign = amount < 0
    ? "-"
    : showSign && amount > 0
      ? "+"
      : "";

  return (
    <strong className={`monthly-summary-amount ${className}`}>
      <span className="monthly-summary-currency">
        {sign}₦
      </span>

      <span>{formattedAmount}</span>
    </strong>
  );
}

function MonthlySummary({ transactions = [] }) {
  const now = new Date();

  const monthlyTransactions = transactions.filter((transaction) => {
    const date = new Date(transaction.date);

    return (
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    );
  });

  const totalReceived = monthlyTransactions.reduce(
    (sum, transaction) =>
      transaction.type === "credit"
        ? sum + Number(transaction.total ?? transaction.amount)
        : sum,
    0,
  );

  const totalSpent = monthlyTransactions.reduce(
    (sum, transaction) =>
      transaction.type === "debit"
        ? sum + Number(transaction.total ?? transaction.amount)
        : sum,
    0,
  );

  // CALCULATE NET MONTHLY CASH FLOW

  const netAmount = totalReceived - totalSpent;

  const netClassName =
    netAmount > 0
      ? "monthly-summary-net-positive"
      : netAmount < 0
        ? "monthly-summary-net-negative"
        : "monthly-summary-net-neutral";

  return (
    <section className="monthly-summary">
      <header className="monthly-summary-header">
        <h2 className="monthly-summary-title">
          Monthly summary
        </h2>

        <span className="monthly-summary-period">
          {now.toLocaleDateString("en-NG", {
            month: "long",
          })}
        </span>
      </header>

      <div className="monthly-summary-content">
        <div className="monthly-summary-row">
          <span>Total received</span>

          <SummaryAmount
            amount={totalReceived}
            className="monthly-summary-income"
          />
        </div>

        <div className="monthly-summary-row">
          <span>Total spent</span>

          <SummaryAmount
            amount={totalSpent}
            className="monthly-summary-expense"
          />
        </div>

        <div
          className={`monthly-summary-row monthly-summary-net ${netClassName}`}
        >
          <span className="monthly-summary-net-label">
            Net
          </span>

          <SummaryAmount
            amount={netAmount}
            showSign
          />
        </div>

        <div className="monthly-summary-row monthly-summary-count">
          <span>Transactions</span>

          <strong>{monthlyTransactions.length}</strong>
        </div>
      </div>
    </section>
  );
}

export default MonthlySummary;