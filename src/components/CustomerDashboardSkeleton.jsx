import Skeleton from "./Skeleton";

function CustomerDashboardSkeleton({ isBusiness = false }) {
  return (
    <main
      className="customer-dashboard customer-dashboard-skeleton"
      role="status"
      aria-label="Loading customer dashboard"
      aria-busy="true"
    >
      {/* DASHBOARD HEADER */}

      <div className="skeleton-dashboard-header">
        <div className="skeleton-header-content">
          <Skeleton width="180px" height="28px" />
          <Skeleton width="260px" height="14px" />
        </div>

        <div className="skeleton-header-actions">
          <Skeleton width="36px" height="36px" radius="8px" />
          <Skeleton width="40px" height="40px" radius="50%" />
        </div>
      </div>

      {/* CUSTOMER GREETING */}

      <div className="skeleton-customer-greeting">
        <Skeleton width="220px" height="28px" />
        <Skeleton width="280px" height="14px" />
      </div>

      {/* DASHBOARD OVERVIEW */}

      <div className="dashboard-overview">

        {/* BALANCE CARD */}

        <section className="skeleton-balance-card">
          <div className="skeleton-balance-heading">
            <Skeleton width="130px" height="14px" />

            <Skeleton
              width="20px"
              height="20px"
              radius="4px"
            />
          </div>

          <Skeleton width="220px" height="38px" />

          <div className="skeleton-account-number">
            <Skeleton width="100px" height="12px" />
            <Skeleton width="150px" height="18px" />
          </div>

          <div className="skeleton-banking-actions">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton
                key={index}
                height="44px"
                radius="8px"
              />
            ))}
          </div>
        </section>

        {/* QUICK TRANSFER */}

        <section className="skeleton-quick-transfer">
          <div className="skeleton-quick-transfer-header">
            <Skeleton width="130px" height="20px" />
            <Skeleton width="60px" height="14px" />
          </div>

          <Skeleton width="200px" height="14px" />

          <div className="skeleton-beneficiaries">
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="skeleton-beneficiary"
              >
                <Skeleton
                  width="48px"
                  height="48px"
                  radius="50%"
                />

                <Skeleton width="48px" height="12px" />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* BUSINESS OPERATIONS */}

      {isBusiness && (
        <section className="skeleton-business-operations">
          <div className="skeleton-section-heading">
            <Skeleton width="180px" height="20px" />
            <Skeleton width="260px" height="14px" />
          </div>

          <div className="skeleton-business-actions">
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="skeleton-business-action"
              >
                <Skeleton
                  width="40px"
                  height="40px"
                  radius="8px"
                />

                <Skeleton width="80%" height="16px" />
                <Skeleton width="95%" height="12px" />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* RECENT TRANSACTIONS */}

      <section className="skeleton-recent-transactions">
        <div className="skeleton-transactions-header">
          <div className="skeleton-section-heading">
            <Skeleton width="180px" height="20px" />
            <Skeleton width="240px" height="14px" />
          </div>

          <Skeleton width="70px" height="14px" />
        </div>

        <div className="skeleton-transaction-list">
          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              className="skeleton-transaction-row"
            >
              <div className="skeleton-transaction-details">
                <Skeleton
                  width="42px"
                  height="42px"
                  radius="50%"
                />

                <div className="skeleton-transaction-info">
                  <Skeleton width="140px" height="14px" />
                  <Skeleton width="100px" height="12px" />
                </div>
              </div>

              <div className="skeleton-transaction-amount">
                <Skeleton width="90px" height="16px" />
                <Skeleton width="65px" height="12px" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default CustomerDashboardSkeleton;