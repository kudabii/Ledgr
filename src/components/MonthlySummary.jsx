import "./MonthlySummary.css";

const formatCurrency = (amount) =>
  amount.toLocaleString("en-NG", {
    style: "currency",
    currency: "NGN",
  });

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

  return (
    <section className="monthly-summary">
      <header className="monthly-summary-header">
        <h2 className="monthly-summary-title">Monthly summary</h2>

        <span className="monthly-summary-period">
          {now.toLocaleDateString("en-NG", {
            month: "long",
          })}
        </span>
      </header>

      <div className="monthly-summary-content">
        <div className="monthly-summary-row">
          <span>Total received</span>

          <strong className="monthly-summary-income">
            {formatCurrency(totalReceived)}
          </strong>
        </div>

        <div className="monthly-summary-row">
          <span>Total spent</span>

          <strong>{formatCurrency(totalSpent)}</strong>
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