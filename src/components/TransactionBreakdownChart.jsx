import { formatCurrency } from "../utils/transactionUtils";

export default function TransactionBreakdownChart({ data = [] }) {
  const totals = data.reduce(
    (summary, item) => {
      summary.count += item.count;
      summary.volume += item.volume;
      summary.revenue += item.revenue;

      return summary;
    },
    {
      count: 0,
      volume: 0,
      revenue: 0,
    },
  );

  return (
    <section className="analytics-chart-card transaction-breakdown-card">
      <header className="analytics-chart-header">
        <h2 className="section-title">Transaction Breakdown</h2>

        <p className="section-description">
          A detailed summary of transactions and generated fees.
        </p>
      </header>

      {data.length === 0 ? (
        <div className="analytics-chart-empty">
          <p className="analytics-empty-message">
            No transactions recorded for this period.
          </p>
        </div>
      ) : (
        <div className="table-wrapper analytics-table-wrapper">
          <table className="analytics-breakdown-table">
            <thead className="analytics-table-head">
              <tr>
                <th scope="col">Transaction Type</th>
                <th scope="col">Count</th>
                <th scope="col">Total Amount</th>
                <th scope="col">Fee Revenue</th>
                <th scope="col">Volume Share</th>
              </tr>
            </thead>

            <tbody className="analytics-table-body">
              {data.map((item) => {
                const percentage =
                  totals.volume > 0
                    ? (item.volume / totals.volume) * 100
                    : 0;

                return (
                  <tr
                    key={item.type}
                    className="analytics-table-row"
                  >
                    <td className="analytics-transaction-type">
                      {item.name}
                    </td>

                    <td className="analytics-transaction-count">
                      {item.count.toLocaleString("en-NG")}
                    </td>

                    <td className="analytics-transaction-amount">
                      {formatCurrency(item.volume)}
                    </td>

                    <td className="analytics-transaction-revenue">
                      {formatCurrency(item.revenue)}
                    </td>

                    <td className="analytics-transaction-share">
                      <div className="analytics-share-details">
                        <div
                          className="analytics-share-track"
                          aria-hidden="true"
                        >
                          <div
                            className="analytics-share-fill"
                            style={{
                              width: `${percentage}%`,
                            }}
                          />
                        </div>

                        <span className="analytics-share-percentage">
                          {percentage.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>

            <tfoot className="analytics-table-footer">
              <tr>
                <th scope="row">Total</th>

                <td>
                  {totals.count.toLocaleString("en-NG")}
                </td>

                <td>{formatCurrency(totals.volume)}</td>

                <td>{formatCurrency(totals.revenue)}</td>

                <td>{totals.volume > 0 ? "100%" : "0%"}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}