import Skeleton from "./Skeleton";

import "./CustomerDashboard.css";
import "./BusinessOperations.css";
import "./DashboardRouteSkeletons.css";

function CustomerDashboardSkeleton({ isBusiness = false }) {
  return (
    <main
      className="customer-dashboard customer-dashboard-skeleton route-skeleton"
      aria-busy="true"
      aria-label="Loading dashboard"
    >
      <header className="dashboard-header">
        <div className="route-skeleton-heading">
          <Skeleton width="225px" height="28px" />
          <Skeleton
            className="customer-skeleton-subtitle"
            width="280px"
            height="14px"
          />
        </div>
      </header>

      <div className="customer-dashboard-content" aria-hidden="true">
        {/* BALANCE AND TRANSACTION OVERVIEW */}

        <section className="dashboard-overview">
          <div className="dashboard-balance-section">
            <section className="customer-skeleton-card customer-skeleton-balance">
              <div className="route-skeleton-between">
                <Skeleton width="78px" height="32px" radius="20px" />
                <div className="route-skeleton-heading">
                  <Skeleton width="86px" height="12px" />
                  <Skeleton width="115px" height="17px" />
                </div>
              </div>

              <div className="route-skeleton-heading">
                <Skeleton width="118px" height="14px" />
                <Skeleton width="205px" height="34px" />
              </div>

              <div className="skeleton-banking-actions">
                {Array.from({ length: 3 }, (_, index) => (
                  <Skeleton key={index} height="40px" radius="10px" />
                ))}
              </div>
            </section>
          </div>

          <div className="dashboard-chart-section">
            <section className="customer-skeleton-card customer-skeleton-chart">
              <div className="route-skeleton-between">
                <Skeleton width="155px" height="17px" />
                <Skeleton width="75px" height="26px" radius="20px" />
              </div>

              <div className="route-skeleton-between">
                <Skeleton width="38%" height="24px" />
                <Skeleton width="38%" height="24px" />
              </div>

              <div className="customer-skeleton-bars">
                {[40, 67, 50, 82, 63, 90, 59].map((height, index) => (
                  <Skeleton
                    key={index}
                    width="100%"
                    height={`${height}%`}
                    radius="4px"
                  />
                ))}
              </div>
              <Skeleton width="70%" height="12px" />
            </section>
          </div>
        </section>

        {/* QUICK TRANSFER AND MONTHLY SUMMARY */}

        <section className="dashboard-secondary-section">
          <div className="dashboard-transfer-section">
            <section className="customer-skeleton-card customer-skeleton-secondary">
              <div className="route-skeleton-between">
                <Skeleton width="125px" height="17px" />
                <Skeleton width="65px" height="15px" />
              </div>
              {Array.from({ length: 2 }, (_, index) => (
                <div key={index} className="route-skeleton-between">
                  <Skeleton width="36px" height="36px" radius="50%" />
                  <div className="route-skeleton-heading route-skeleton-flex">
                    <Skeleton width="110px" height="14px" />
                    <Skeleton width="90px" height="11px" />
                  </div>
                  <Skeleton width="30px" height="30px" radius="8px" />
                </div>
              ))}
            </section>
          </div>

          <div className="dashboard-summary-section">
            <section className="customer-skeleton-card customer-skeleton-secondary">
              <div className="route-skeleton-between">
                <Skeleton width="145px" height="17px" />
                <Skeleton width="62px" height="24px" radius="20px" />
              </div>
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="route-skeleton-between">
                  <Skeleton width="40%" height="13px" />
                  <Skeleton width={index === 3 ? "20%" : "43%"} height="15px" />
                </div>
              ))}
            </section>
          </div>
        </section>

        {/* BUSINESS OPERATIONS */}

        {isBusiness && (
          <section className="business-operations">
            <Skeleton className="customer-skeleton-business-title" width="180px" height="20px" />
            <div className="business-actions">
              {Array.from({ length: 3 }, (_, index) => (
                <div className="business-action" key={index}>
                  <Skeleton width="44px" height="44px" radius="12px" />
                  <div className="business-action-content route-skeleton-flex">
                    <Skeleton width="130px" height="16px" />
                    <Skeleton width="175px" height="12px" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* RECENT TRANSACTIONS */}

        <section className="dashboard-activity-section">
          <div className="recent-transactions">
            <div className="skeleton-transactions-header">
              <Skeleton width="150px" height="20px" />
              <Skeleton width="65px" height="14px" />
            </div>

            <div className="skeleton-transaction-list">
              {Array.from({ length: 5 }, (_, index) => (
                <div key={index} className="skeleton-transaction-row">
                  <div className="skeleton-transaction-details route-skeleton-flex">
                    <Skeleton width="40px" height="40px" radius="50%" />
                    <div className="skeleton-transaction-info route-skeleton-flex">
                      <Skeleton width="135px" height="14px" />
                      <Skeleton width="90px" height="12px" />
                    </div>
                  </div>

                  <div className="skeleton-transaction-amount">
                    <Skeleton width="90px" height="16px" />
                    <Skeleton width="58px" height="12px" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default CustomerDashboardSkeleton;
