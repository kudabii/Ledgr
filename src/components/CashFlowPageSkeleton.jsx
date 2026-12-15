import DashboardHeader from "./DashboardHeader";

import "./CashFlowPage.css";
import "./CashFlowPageSkeleton.css";

function CashFlowPageSkeleton() {
  return (
    <main
      className="cash-flow-page cash-flow-skeleton"
      aria-busy="true"
      aria-label="Loading cash flow analytics"
    >
      <DashboardHeader
        title="Cash Flow Analytics"
        description="Monitor your business income, expenses and cash movement."
      />

      <div
        className="cash-flow-skeleton-content"
        aria-hidden="true"
      >
        {/* FILTER SKELETON */}

        <div className="cash-flow-toolbar">
          <div className="cash-flow-skeleton-filter cash-flow-skeleton-block" />
        </div>

        {/* SUMMARY CARDS SKELETON */}

        <section className="cash-flow-summary-grid">
          {Array.from({ length: 3 }, (_, index) => (
            <article
              key={index}
              className={`cash-flow-summary-card ${
                index === 2 ? "cash-flow-card-net" : ""
              }`}
            >
              <div className="cash-flow-card-header">
                <div className="cash-flow-skeleton-label cash-flow-skeleton-block" />

                <div className="cash-flow-skeleton-icon cash-flow-skeleton-block" />
              </div>

              <div className="cash-flow-skeleton-amount cash-flow-skeleton-block" />

              <div className="cash-flow-skeleton-description cash-flow-skeleton-block" />
            </article>
          ))}
        </section>

        {/* CHART SKELETON */}

        <section className="cash-flow-chart-card">
          <div className="cash-flow-skeleton-heading cash-flow-skeleton-block" />

          <div className="cash-flow-skeleton-subheading cash-flow-skeleton-block" />

          <div className="cash-flow-skeleton-chart cash-flow-skeleton-block" />
        </section>

        {/* BREAKDOWN SKELETON */}

        <section className="cash-flow-breakdown">
          <div className="cash-flow-section-header">
            <div className="cash-flow-skeleton-heading cash-flow-skeleton-block" />
          </div>

          <div className="cash-flow-breakdown-grid">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="cash-flow-breakdown-item"
              >
                <div className="cash-flow-skeleton-label cash-flow-skeleton-block" />

                <div className="cash-flow-skeleton-count cash-flow-skeleton-block" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export default CashFlowPageSkeleton;