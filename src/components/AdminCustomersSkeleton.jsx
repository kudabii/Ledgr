import Skeleton from "./Skeleton";
import TableSkeleton from "./TableSkeleton";

function AdminCustomersSkeleton() {
  return (
    <main
      className="admin-customers-page admin-customers-skeleton"
      role="status"
      aria-label="Loading customers"
      aria-busy="true"
    >
      {/* HEADER */}

      <div className="dashboard-header">
        <div className="customers-skeleton-heading">
          <Skeleton width="150px" height="28px" />
          <Skeleton width="310px" height="14px" />
        </div>

        <div className="customers-skeleton-header-actions">
          <Skeleton
            width="122px"
            height="48px"
            radius="12px"
          />
        </div>
      </div>

      <section className="admin-customer-management">
        {/* SECTION HEADER */}

        <div className="admin-customer-header">
          <div className="admin-customer-heading customers-skeleton-heading">
            <Skeleton width="180px" height="20px" />
            <Skeleton width="280px" height="14px" />
          </div>

          <div className="customers-skeleton-count">
            <Skeleton width="100px" height="30px" radius="8px" />
          </div>
        </div>

        {/* FILTERS */}

        <div className="customer-filters">
          <div className="customer-search-wrapper">
            <Skeleton
              width="100%"
              height="44px"
              radius="10px"
            />
          </div>

          <div className="customer-type-filter customers-skeleton-filter">
            <Skeleton
              width="100%"
              height="44px"
              radius="10px"
            />
          </div>

          <div className="customer-status-filter customers-skeleton-filter">
            <Skeleton
              width="100%"
              height="44px"
              radius="10px"
            />
          </div>

          <div className="customers-skeleton-reset">
            <Skeleton
              width="76px"
              height="44px"
              radius="10px"
            />
          </div>
        </div>

        {/* TABLE */}

        <div className="customer-results">
          <TableSkeleton columns={6} rows={10} />
        </div>

        {/* PAGINATION */}

        <div className="customer-pagination">
          <div className="customers-skeleton-pagination-info">
            <Skeleton width="190px" height="14px" />
          </div>

          <div className="customer-pagination-controls">
            <Skeleton
              width="100px"
              height="36px"
              radius="8px"
            />

            <Skeleton width="80px" height="14px" />

            <Skeleton
              width="80px"
              height="36px"
              radius="8px"
            />
          </div>
        </div>
      </section>
    </main>
  );
}

export default AdminCustomersSkeleton;