import Skeleton from "./Skeleton";

import "./AdminDashboard.css";

function AdminDashboardSkeleton() {
  return (
    <main
      className="admin-dashboard admin-dashboard-skeleton"
      role="status"
      aria-label="Loading admin dashboard"
      aria-busy="true"
    >
      {/* DASHBOARD HEADING AND DATE FILTER */}

      <div className="admin-dashboard-toolbar">
        <div className="dashboard-header">
          <div className="skeleton-header-content">
            <Skeleton width="250px" height="28px" />
            <Skeleton width="300px" height="14px" />
          </div>
        </div>

        <Skeleton width="180px" height="44px" radius="12px" />
      </div>

      {/* FINANCIAL ANALYTICS */}

      <section className="admin-overview-charts" aria-hidden="true">
        <div className="analytics-chart-card transaction-volume-chart">
          <div className="analytics-chart-header transaction-activity-header">
            <div className="transaction-activity-heading">
              <Skeleton width="155px" height="19px" />
              <Skeleton width="210px" height="13px" />
            </div>
            <Skeleton width="108px" height="40px" radius="9px" />
          </div>

          <div className="admin-overview-skeleton-plot">
            <div className="admin-overview-skeleton-axis">
              {Array.from({ length: 5 }, (_, index) => (
                <Skeleton key={index} width="32px" height="11px" />
              ))}
            </div>

            <div className="admin-overview-skeleton-bars">
              {[46, 68, 55, 80, 62, 92, 74].map((height, index) => (
                <div className="admin-overview-skeleton-group" key={index}>
                  <Skeleton width="29%" height={`${height}%`} radius="4px" />
                  <Skeleton width="29%" height={`${height * 0.65}%`} radius="4px" />
                  <Skeleton width="29%" height={`${height * 0.45}%`} radius="4px" />
                </div>
              ))}
            </div>

            <div className="admin-overview-skeleton-days">
              {Array.from({ length: 7 }, (_, index) => (
                <Skeleton key={index} width="24px" height="10px" />
              ))}
            </div>
          </div>

          <div className="admin-overview-skeleton-legend">
            <Skeleton width="70px" height="12px" />
            <Skeleton width="82px" height="12px" />
            <Skeleton width="67px" height="12px" />
          </div>
        </div>

        <div className="analytics-chart-card revenue-trend-chart">
          <div className="analytics-chart-header">
            <Skeleton width="140px" height="19px" />
            <Skeleton width="205px" height="13px" />
          </div>

          <div className="revenue-trend-summary">
            <Skeleton width="100px" height="12px" />
            <Skeleton width="155px" height="28px" />
          </div>

          <Skeleton
            className="admin-overview-skeleton-revenue"
            height="150px"
            radius="8px"
          />
        </div>
      </section>

      <div className="admin-overview-summary-heading">
        <Skeleton width="220px" height="19px" />
        <Skeleton width="125px" height="14px" />
      </div>

      {/* SUMMARY CARDS */}

      <section className="admin-summary">
        {Array.from({ length: 4 }, (_, index) => (
          <article key={index} className="admin-summary-card">
            <div className="summary-card-header">
              <Skeleton width="65%" height="14px" />

              <Skeleton width="20px" height="20px" radius="4px" />
            </div>

            <Skeleton width="75%" height="32px" />
          </article>
        ))}
      </section>

      {/* ACCOUNT OVERVIEW */}

      <div className="admin-overview">
        {/* ACCOUNT DISTRIBUTION */}

        <section className="admin-account-overview">
          <div className="admin-section-header skeleton-section-heading">
            <Skeleton width="180px" height="20px" />
            <Skeleton width="260px" height="14px" />
          </div>

          <div className="account-distribution">
            {Array.from({ length: 2 }, (_, index) => (
              <div key={index} className="distribution-item">
                <div className="distribution-header">
                  <Skeleton width="45%" height="14px" />
                  <Skeleton width="20%" height="14px" />
                </div>

                <Skeleton height="8px" radius="20px" />
              </div>
            ))}
          </div>
        </section>

        {/* ACCOUNT STATUS */}

        <section className="admin-status-overview">
          <div className="admin-section-header skeleton-section-heading">
            <Skeleton width="140px" height="20px" />
            <Skeleton width="240px" height="14px" />
          </div>

          <div className="account-status-summary">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="status-summary-item">
                <div className="status-summary-label">
                  <Skeleton width="10px" height="10px" radius="50%" />

                  <Skeleton width="80px" height="14px" />
                </div>

                <Skeleton width="24px" height="16px" />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* CUSTOMER ACCOUNTS PREVIEW */}

      <section className="admin-customer-preview">
        <div className="admin-customer-preview-header">
          <div className="skeleton-section-heading">
            <Skeleton width="160px" height="20px" />
            <Skeleton width="230px" height="14px" />
          </div>

          <Skeleton width="140px" height="36px" radius="6px" />
        </div>

        <div className="table-wrapper">
          <table className="customer-table skeleton-table">
            <thead className="skeleton-table-head">
              <tr className="skeleton-table-row">
                {Array.from({ length: 6 }, (_, index) => (
                  <th key={index} className="skeleton-table-cell">
                    <Skeleton width="80px" height="14px" />
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="skeleton-table-body">
              {Array.from({ length: 5 }, (_, index) => (
                <tr key={index} className="skeleton-table-row">
                  <td className="skeleton-table-cell">
                    <Skeleton width="95px" height="14px" />
                  </td>

                  <td className="skeleton-table-cell">
                    <Skeleton width="130px" height="14px" />
                  </td>

                  <td className="skeleton-table-cell">
                    <Skeleton width="70px" height="14px" />
                  </td>

                  <td className="skeleton-table-cell">
                    <Skeleton width="90px" height="14px" />
                  </td>

                  <td className="skeleton-table-cell">
                    <Skeleton width="65px" height="24px" radius="20px" />
                  </td>

                  <td className="skeleton-table-cell">
                    <Skeleton width="34px" height="34px" radius="8px" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default AdminDashboardSkeleton;
