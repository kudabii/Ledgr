import { useSearchParams } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { formatCurrency } from "../utils/transactionUtils";
import Dropdown from "./Dropdown";

const METRIC_OPTIONS = [
  { label: "Transaction Amount", value: "amount" },
  { label: "Transaction Count", value: "count" },
];

const OVERVIEW_METRIC_OPTIONS = [
  { label: "Amount", value: "amount" },
  { label: "Count", value: "count" },
];

const COLORS = {
  deposits: "#2563eb",
  withdrawals: "#94a3b8",
  transfers: "#14b8a6",
};

const OVERVIEW_COLORS = {
  deposits: "#246138",
  withdrawals: "#b4dc92",
  transfers: "#4b9680",
};

function formatChartDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(
    "en-NG",
    {
      day: "numeric",
      month: "short",
    },
  );
}

export default function TransactionVolumeChart({
  data = [],
  variant = "analytics",
}) {
  const isOverview = variant === "overview";
  const colors = isOverview ? OVERVIEW_COLORS : COLORS;
  const metricOptions = isOverview
    ? OVERVIEW_METRIC_OPTIONS
    : METRIC_OPTIONS;

  // URL METRIC FILTER

  const [searchParams, setSearchParams] = useSearchParams();

  const metricParam = searchParams.get("volumeMetric");

  const metric = METRIC_OPTIONS.some(
    (option) => option.value === metricParam,
  )
    ? metricParam
    : "amount";

  function setMetric(value) {
    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);

      if (value === "amount") {
        params.delete("volumeMetric");
      } else {
        params.set("volumeMetric", value);
      }

      return params;
    });
  }

  const isAmount = metric === "amount";

  const depositKey = isAmount ? "deposits" : "depositCount";
  const withdrawalKey = isAmount
    ? "withdrawals"
    : "withdrawalCount";
  const transferKey = isAmount ? "transfers" : "transferCount";

  const hasActivity = data.some(
    (day) =>
      day[depositKey] > 0 ||
      day[withdrawalKey] > 0 ||
      day[transferKey] > 0,
  );

  function formatAxisValue(value) {
    const formatted = new Intl.NumberFormat("en-NG", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);

    return isAmount ? `₦${formatted}` : formatted;
  }

  function formatTooltipValue(value) {
    return isAmount
      ? formatCurrency(Number(value))
      : Number(value).toLocaleString("en-NG");
  }

  return (
    <section className="analytics-chart-card transaction-volume-chart">
      <header className="analytics-chart-header transaction-activity-header">
        <div className="transaction-activity-heading">
          <h2 className="section-title">Transaction Activity</h2>

          <p className="section-description">
            {isOverview
              ? "Deposits, withdrawals and transfers."
              : "Compare deposits, withdrawals and transfers over time."}
          </p>
        </div>

        <Dropdown
          options={metricOptions}
          value={metric}
          onChange={setMetric}
          className="transaction-activity-dropdown"
          ariaLabel="Select transaction activity metric"
        />
      </header>

      {!hasActivity ? (
        <div className="analytics-chart-empty">
          <p className="analytics-empty-message">
            No customer transaction activity for this period.
          </p>
        </div>
      ) : (
        <div className="analytics-chart-container transaction-activity-container">
          <ResponsiveContainer width="100%" height={isOverview ? 240 : 320}>
            <BarChart
              data={data}
              barGap={4}
              barCategoryGap="25%"
              margin={{
                top: 16,
                right: 12,
                left: isOverview ? 0 : 8,
                bottom: 10,
              }}
            >
              <CartesianGrid
                stroke="#e4e4e7"
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="date"
                tickFormatter={formatChartDate}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: isOverview ? 11 : 12 }}
                tickMargin={12}
                minTickGap={20}
              />

              <YAxis
                tickFormatter={formatAxisValue}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: isOverview ? 11 : 12 }}
                allowDecimals={isAmount}
                width={isOverview ? 58 : 75}
              />

              <Tooltip
                formatter={formatTooltipValue}
                labelFormatter={formatChartDate}
                cursor={{ fill: "transparent" }}
                contentStyle={{
                  border: "1px solid #e4e4e7",
                  borderRadius: "8px",
                  fontSize: "13px",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.06)",
                }}
              />

              <Legend
                iconType="circle"
                iconSize={9}
                wrapperStyle={{
                  fontSize: isOverview ? "11px" : "13px",
                  paddingTop: isOverview ? "8px" : "20px",
                }}
              />

              <Bar
                dataKey={depositKey}
                name="Deposits"
                fill={colors.deposits}
                radius={[4, 4, 0, 0]}
                maxBarSize={isOverview ? 20 : 28}
                animationDuration={500}
              />

              <Bar
                dataKey={withdrawalKey}
                name="Withdrawals"
                fill={colors.withdrawals}
                radius={[4, 4, 0, 0]}
                maxBarSize={isOverview ? 20 : 28}
                animationDuration={500}
              />

              <Bar
                dataKey={transferKey}
                name="Transfers"
                fill={colors.transfers}
                radius={[4, 4, 0, 0]}
                maxBarSize={isOverview ? 20 : 28}
                animationDuration={500}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
