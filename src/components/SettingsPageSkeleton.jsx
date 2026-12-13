import Skeleton from "./Skeleton";

function SettingsPageSkeleton() {
  return (
    <main
      className="settings-page settings-page-skeleton"
      aria-busy="true"
      aria-label="Loading account settings"
    >
      {/* HEADER */}

      <header className="dashboard-header">
        <Skeleton width="160px" height="24px" />

        <div className="dashboard-header-actions">
          <Skeleton width="36px" height="36px" />
          <Skeleton width="40px" height="36px" />
        </div>
      </header>

      {/* PAGE HEADING */}

      <div className="settings-page-heading settings-skeleton-heading">
        <Skeleton width="160px" height="28px" />
        <Skeleton width="380px" height="14px" />
      </div>

      {/* SETTINGS CARD */}

      <section className="settings-card">
        <div className="settings-section-heading settings-skeleton-heading">
          <Skeleton width="140px" height="20px" />
          <Skeleton width="300px" height="13px" />
        </div>

        <div className="settings-options">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="settings-option"
            >
              <div className="settings-skeleton-icon">
                <Skeleton width="22px" height="22px" />
              </div>

              <div className="settings-option-content settings-skeleton-content">
                <Skeleton width="180px" height="14px" />
                <Skeleton width="85%" height="13px" />
              </div>

              <div className="settings-skeleton-control">
                <Skeleton
                  width={index === 3 ? "60px" : "44px"}
                  height={index === 3 ? "14px" : "26px"}
                  radius={index === 3 ? "4px" : "20px"}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SAVE NOTICE */}

      <div className="settings-save-notice">
        <Skeleton width="200px" height="12px" />
      </div>
    </main>
  );
}

export default SettingsPageSkeleton;