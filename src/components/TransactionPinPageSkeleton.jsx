import Skeleton from "./Skeleton";

function TransactionPinPageSkeleton() {
  return (
    <main
      className="transaction-pin-page pin-page-skeleton"
      aria-busy="true"
      aria-label="Loading transaction PIN settings"
    >
      <div className="dashboard-header">
        <div className="pin-skeleton-heading">
          <Skeleton width="190px" height="28px" />
          <Skeleton width="320px" height="14px" />
        </div>

        <div className="dashboard-header-actions">
          <Skeleton width="34px" height="34px" radius="50%" />
          <Skeleton width="34px" height="34px" radius="50%" />
        </div>
      </div>

      <div className="pin-settings-content">
        <Skeleton width="130px" height="18px" />

        <div className="pin-settings-layout">
          <section className="pin-settings-card">
            <div className="pin-settings-header">
              <Skeleton width="26px" height="26px" />

              <div className="pin-settings-heading">
                <Skeleton width="210px" height="20px" />
                <Skeleton width="240px" height="14px" />
              </div>
            </div>

            <div className="pin-settings-form">
              {Array.from({ length: 3 }, (_, index) => (
                <div
                  className="pin-settings-field"
                  key={index}
                >
                  <Skeleton width="90px" height="14px" />
                  <Skeleton height="48px" radius="10px" />
                </div>
              ))}

              <div className="pin-settings-actions">
                <Skeleton
                  width="150px"
                  height="44px"
                  radius="8px"
                />
              </div>
            </div>
          </section>

          <aside className="pin-security-card">
            <Skeleton width="26px" height="26px" />
            <Skeleton width="180px" height="20px" />
            <Skeleton height="14px" />
            <Skeleton width="80%" height="14px" />

            <div className="pin-security-list pin-skeleton-list">
              {Array.from({ length: 4 }, (_, index) => (
                <div
                  className="pin-skeleton-list-item"
                  key={index}
                >
                  <Skeleton
                    width="5px"
                    height="5px"
                    radius="50%"
                  />

                  <Skeleton
                    width={`${90 - index * 5}%`}
                    height="13px"
                  />
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default TransactionPinPageSkeleton;