import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { formatCurrency } from "../utils/transactionUtils";

function formatChartDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(
    "en-NG",
    {
      day: "numeric",
      month: "short",
    },
  );
}

function formatAxisValue(value) {
  return `₦${new Intl.NumberFormat("en-NG", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value)}`;
}

export default function RevenueTrendChart({
  data = [],
  variant = "analytics",
}) {
  const isOverview = variant === "overview";
  const Chart = isOverview ? AreaChart : LineChart;
  const color = isOverview ? "#246138" : "#2563eb";

  const totalRevenue = data.reduce(
    (total, day) => total + day.revenue,
    0,
  );

  const hasRevenue = totalRevenue > 0;

  return (
    <section className="analytics-chart-card revenue-trend-chart">
      <header className="analytics-chart-header">
        <h2 className="section-title">Revenue Trends</h2>

        <p className="section-description">
          Track income generated from transaction fees.
        </p>
      </header>

      <div className="revenue-trend-summary">
        <span className="revenue-trend-label">
          Total fee revenue
        </span>

        <h3 className="revenue-trend-value">
          {formatCurrency(totalRevenue)}
        </h3>
      </div>

      {!hasRevenue ? (
        <div className="analytics-chart-empty">
          <p className="analytics-empty-message">
            No fee revenue recorded for this period.
          </p>
        </div>
      ) : (
        <div className="analytics-chart-container revenue-chart-container">
          <ResponsiveContainer width="100%" height={isOverview ? 190 : 240}>
            <Chart
              data={data}
              margin={{
                top: 12,
                right: 12,
                left: 0,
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
                width={isOverview ? 55 : 65}
              />

              <Tooltip
                formatter={(value) => [
                  formatCurrency(Number(value)),
                  "Fee Revenue",
                ]}
                labelFormatter={formatChartDate}
                cursor={{
                  stroke: "#d4d4d8",
                  strokeDasharray: "4 4",
                }}
                contentStyle={{
                  border: "1px solid #e4e4e7",
                  borderRadius: "8px",
                  fontSize: "13px",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.06)",
                }}
              />

              {isOverview ? (
                <Area
                  type="linear"
                  dataKey="revenue"
                  stroke={color}
                  strokeWidth={2}
                  fill={color}
                  fillOpacity={0.16}
                  dot={{ r: 3, fill: color, strokeWidth: 0 }}
                  activeDot={{ r: 5, stroke: "#ffffff", strokeWidth: 2 }}
                  animationDuration={500}
                />
              ) : (
                <Line
                  type="linear"
                  dataKey="revenue"
                  stroke={color}
                  strokeWidth={2}
                  dot={{
                    r: 3,
                    fill: color,
                    strokeWidth: 0,
                  }}
                  activeDot={{
                    r: 5,
                    stroke: "#ffffff",
                    strokeWidth: 2,
                  }}
                  animationDuration={500}
                />
              )}
            </Chart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
