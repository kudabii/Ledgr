import Skeleton from "./Skeleton";

function NotificationsPageSkeleton() {
  return (
    <main
      className="notifications-page notifications-page-skeleton"
      aria-busy="true"
      aria-label="Loading notifications"
    >
      {/* DASHBOARD HEADER */}

      <header className="dashboard-header">
        <div className="dashboard-header-heading">
          <Skeleton width="120px" height="14px" />
        </div>

        <div className="dashboard-header-actions">
          <Skeleton width="36px" height="36px" radius="8px" />
          <Skeleton width="40px" height="40px" radius="8px" />
        </div>
      </header>

      {/* PAGE HEADING */}

      <div className="notifications-page-heading">
        <div className="notifications-page-intro notifications-skeleton-intro">
          <Skeleton width="200px" height="28px" />
          <Skeleton width="360px" height="14px" />
        </div>

        <Skeleton
          width="160px"
          height="42px"
          radius="8px"
          className="notifications-skeleton-mark-all"
        />
      </div>

      {/* NOTIFICATION HISTORY */}

      <section className="notifications-history">
        <div className="notifications-toolbar">
          <div className="notifications-filter-tabs">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton
                key={index}
                width="85px"
                height="36px"
                radius="6px"
              />
            ))}
          </div>

          <div className="notifications-search-wrapper">
            <Skeleton
              width="100%"
              height="44px"
              radius="8px"
            />
          </div>
        </div>

        {/* NOTIFICATION ROWS */}

        <div className="notifications-history-list">
          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              className="notification-item notifications-history-item notifications-skeleton-item"
            >
              <div className="notification-item-icon">
                <Skeleton
                  width="24px"
                  height="24px"
                  radius="6px"
                />
              </div>

              <div className="notification-item-content notifications-skeleton-content">
                <Skeleton width="160px" height="14px" />

                <Skeleton
                  width={index % 2 === 0 ? "85%" : "65%"}
                  height="13px"
                />
              </div>

              <div className="notifications-item-meta">
                <Skeleton width="130px" height="12px" />
                <Skeleton
                  width="7px"
                  height="7px"
                  radius="50%"
                />
              </div>
            </div>
          ))}
        </div>

        {/* PAGINATION */}

        <div className="notifications-pagination">
          <Skeleton width="210px" height="13px" />

          <div className="notifications-pagination-controls">
            <Skeleton width="36px" height="36px" />
            <Skeleton width="48px" height="13px" />
            <Skeleton width="36px" height="36px" />
          </div>
        </div>
      </section>
    </main>
  );
}

export default NotificationsPageSkeleton;