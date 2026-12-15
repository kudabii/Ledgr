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

import { ChartNoAxesCombined } from "lucide-react";
import { groupCashFlowByDate } from "../utils/cashFlow";

// FORMAT CHART DATE

function formatDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

// FORMAT CURRENCY

function formatCurrency(value) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(value);
}

// FORMAT Y-AXIS VALUES

function formatAxisValue(value) {
  return `₦${Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value)}`;
}

// CUSTOM CHART TOOLTIP

function CashFlowTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="cash-flow-chart-tooltip">
      <p className="cash-flow-tooltip-date">{formatDate(label)}</p>

      {payload.map((item) => (
        <div key={item.dataKey} className="cash-flow-tooltip-item">
          <span
            className="cash-flow-tooltip-indicator"
            style={{ backgroundColor: item.color }}
          />

          <span className="cash-flow-tooltip-label">{item.name}</span>

          <strong className="cash-flow-tooltip-value">
            {formatCurrency(item.value)}
          </strong>
        </div>
      ))}
    </div>
  );
}

// CASH FLOW CHART

function CashFlowChart({ transactions = [] }) {
  const chartData = groupCashFlowByDate(transactions);

  return (
    <section className="cash-flow-chart-card">
      <div className="cash-flow-section-header">
        <div className="cash-flow-chart-heading">
          <h2 className="cash-flow-section-title">Cash flow overview</h2>

          <p className="cash-flow-chart-description">
            Compare incoming and outgoing funds over time.
          </p>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="cash-flow-chart-empty">
          <ChartNoAxesCombined size={40} aria-hidden="true" />

          <h3>No cash flow activity</h3>

          <p>There are no transactions within the selected period.</p>
        </div>
      ) : (
        <div className="cash-flow-chart-container">
          <ResponsiveContainer width="100%" height={320}>
            <BarChart
              data={chartData}
              margin={{
                top: 15,
                right: 10,
                left: 0,
                bottom: 5,
              }}
              barGap={4}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="var(--color-border)"
              />

              <XAxis
                dataKey="date"
                tickFormatter={formatDate}
                axisLine={false}
                tickLine={false}
                tickMargin={12}
                fontSize={12}
                minTickGap={20}
              />

              <YAxis
                tickFormatter={formatAxisValue}
                axisLine={false}
                tickLine={false}
                fontSize={12}
                width={65}
              />
              <Tooltip content={<CashFlowTooltip />} cursor={false} />

              <Legend
                iconType="circle"
                iconSize={9}
                wrapperStyle={{
                  fontSize: "12px",
                  paddingTop: "20px",
                }}
              />

              <Bar
                dataKey="inflow"
                name="Inflow"
                fill="var(--color-primary)"
                radius={[5, 5, 0, 0]}
                maxBarSize={32}
              />

              <Bar
                dataKey="outflow"
                name="Outflow"
                fill="#E5A45C"
                radius={[5, 5, 0, 0]}
                maxBarSize={32}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

export default CashFlowChart;
