import DashboardHeader from "./DashboardHeader";
import Skeleton from "./Skeleton";
import TableSkeleton from "./TableSkeleton";

function AdminCustomerDetailsSkeleton() {
  return (
    <main
      className="admin-customer-details-page customer-details-skeleton"
      aria-busy="true"
      aria-label="Loading customer details"
    >
      <DashboardHeader
        title="Customer Details"
        description="View and manage customer account information."
      />

      <Skeleton width="150px" height="18px" />

      {/* CUSTOMER PROFILE SKELETON */}

      <section className="customer-profile-card">
        <div className="customer-profile-header">
          <div className="customer-profile-identity">
            <Skeleton
              width="64px"
              height="64px"
              radius="50%"
              className="customer-skeleton-avatar"
            />

            <div className="customer-profile-heading customer-skeleton-heading">
              <Skeleton width="200px" height="24px" />
              <Skeleton width="140px" height="16px" />
            </div>
          </div>

          <div className="customer-profile-actions">
            <Skeleton width="145px" height="42px" />
            <Skeleton width="145px" height="42px" />
            <Skeleton width="42px" height="42px" />
          </div>
        </div>

        {/* ACCOUNT INFORMATION SKELETON */}

        <div className="customer-profile-information">
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="customer-profile-field"
            >
              <Skeleton width="100px" height="14px" />
              <Skeleton width="80px" height="20px" />
            </div>
          ))}
        </div>
      </section>

      {/* FINANCIAL SUMMARY SKELETON */}

      <section className="customer-details-summary">
        {Array.from({ length: 4 }, (_, index) => (
          <article
            key={index}
            className="customer-details-summary-card"
          >
            <div className="customer-summary-header">
              <Skeleton width="60%" height="14px" />

              <Skeleton
                width="40px"
                height="40px"
                radius="10px"
              />
            </div>

            <Skeleton width="80%" height="28px" />
          </article>
        ))}
      </section>

      {/* TRANSACTION HISTORY SKELETON */}

      <section className="customer-details-transactions">
        <div className="customer-details-transactions-header">
          <div className="customer-details-transactions-heading">
            <Skeleton width="180px" height="22px" />
            <Skeleton width="280px" height="14px" />
          </div>

          <Skeleton width="100px" height="14px" />
        </div>

        {/* FILTER SKELETON */}

        <div className="customer-details-filters">
          <Skeleton height="44px" />
          <Skeleton height="44px" />
          <Skeleton height="44px" />
          <Skeleton width="76px" height="44px" />
        </div>

        <TableSkeleton columns={7} rows={5} />

        {/* PAGINATION SKELETON */}

        <div className="customer-pagination customer-details-pagination">
          <Skeleton width="180px" height="16px" />

          <div className="customer-pagination-controls">
            <Skeleton width="90px" height="36px" />
            <Skeleton width="80px" height="16px" />
            <Skeleton width="90px" height="36px" />
          </div>
        </div>
      </section>
    </main>
  );
}

export default AdminCustomerDetailsSkeleton;