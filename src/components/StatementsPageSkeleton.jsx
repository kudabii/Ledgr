import Skeleton from "./Skeleton";

function StatementsPageSkeleton() {
  return (
    <main
      className="statements-page statements-page-skeleton"
      aria-busy="true"
      aria-label="Loading account statements"
    >
      {/* DASHBOARD HEADER */}

      <header className="dashboard-header">
        <Skeleton width="150px" height="26px" />

        <div className="dashboard-header-actions">
          <Skeleton width="36px" height="36px" radius="8px" />
          <Skeleton width="40px" height="36px" radius="8px" />
        </div>
      </header>

      {/* PAGE HEADING */}

      <div className="statements-page-heading">
        <div className="statements-page-intro statement-skeleton-intro">
          <Skeleton width="240px" height="28px" />
          <Skeleton width="420px" height="14px" />
        </div>

        <Skeleton
          className="statement-skeleton-download"
          width="155px"
          height="44px"
          radius="8px"
        />
      </div>

      {/* STATEMENT FILTER CARD */}

      <section className="statement-filter-card">
        <div className="statement-filter-heading">
          <Skeleton width="24px" height="24px" />

          <div className="statement-filter-intro statement-skeleton-intro">
            <Skeleton width="150px" height="18px" />
            <Skeleton width="260px" height="13px" />
          </div>
        </div>

        <div className="statement-filter-form">
          {Array.from({ length: 2 }, (_, index) => (
            <div
              className="form-group statement-date-group"
              key={index}
            >
              <Skeleton width="75px" height="13px" />

              <Skeleton
                width="100%"
                height="44px"
                radius="8px"
              />
            </div>
          ))}

          <div className="statement-skeleton-generate">
            <Skeleton
              width="185px"
              height="44px"
              radius="8px"
            />
          </div>
        </div>
      </section>

      {/* EMPTY STATE SKELETON */}

      <div className="statement-results">
        <section className="statement-empty-state statement-skeleton-empty">
          <Skeleton
            width="40px"
            height="40px"
            radius="8px"
          />

          <Skeleton width="190px" height="18px" />

          <div className="statement-skeleton-description">
            <Skeleton width="320px" height="13px" />
            <Skeleton width="240px" height="13px" />
          </div>
        </section>
      </div>
    </main>
  );
}

export default StatementsPageSkeleton;