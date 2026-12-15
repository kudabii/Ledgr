import { useSearchParams } from "react-router-dom";
import { formatCurrency } from "../utils/transactionUtils";
import Dropdown from "./Dropdown";

const METRIC_OPTIONS = [
  { label: "Transaction Volume", value: "volume" },
  { label: "Transaction Count", value: "count" },
  { label: "Fee Revenue", value: "revenue" },
];

export default function AccountActivityChart({ data = [] }) {
  // URL METRIC FILTER

  const [searchParams, setSearchParams] = useSearchParams();

  const metricParam = searchParams.get("activityMetric");

  const metric = METRIC_OPTIONS.some(
    (option) => option.value === metricParam,
  )
    ? metricParam
    : "volume";

  function setMetric(value) {
    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);

      if (value === "volume") {
        params.delete("activityMetric");
      } else {
        params.set("activityMetric", value);
      }

      return params;
    });
  }

  const total = data.reduce(
    (sum, account) => sum + account[metric],
    0,
  );

  function formatValue(value) {
    return metric === "count"
      ? value.toLocaleString("en-NG")
      : formatCurrency(value);
  }

  return (
    <section className="analytics-chart-card account-activity-chart">
      <header className="analytics-chart-header account-activity-header">
        <div className="account-activity-heading">
          <h2 className="section-title">Customer Activity</h2>

          <p className="section-description">
            Compare individual and business account activity.
          </p>
        </div>

        <Dropdown
          options={METRIC_OPTIONS}
          value={metric}
          onChange={setMetric}
          className="analytics-metric-dropdown"
          ariaLabel="Select customer activity metric"
        />
      </header>

      <div className="account-activity-summary">
        <span className="account-activity-total-label">
          {METRIC_OPTIONS.find((option) => option.value === metric).label}
        </span>

        <h3 className="account-activity-total-value">
          {formatValue(total)}
        </h3>
      </div>

      <div className="account-activity-list">
        {data.map((account) => {
          const value = account[metric];

          const percentage =
            total > 0 ? (value / total) * 100 : 0;

          return (
            <div
              key={account.type}
              className="account-activity-item"
            >
              <div className="account-activity-details">
                <span className="account-activity-name">
                  {account.name} accounts
                </span>

                <span className="account-activity-value">
                  {formatValue(value)}
                </span>
              </div>

              <div
                className="account-activity-track"
                role="progressbar"
                aria-label={`${account.name} account share`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Number(percentage.toFixed(1))}
              >
                <div
                  className={`account-activity-fill activity-${account.type}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <span className="account-activity-percentage">
                {percentage.toFixed(1)}% of total
              </span>
            </div>
          );
        })}
      </div>

      {total === 0 && (
        <p className="account-activity-empty">
          No activity recorded for the selected metric.
        </p>
      )}
    </section>
  );
}