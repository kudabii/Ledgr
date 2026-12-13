import Skeleton from "./Skeleton";

function ChangePasswordPageSkeleton() {
  return (
    <main
      className="change-password-page password-page-skeleton"
      aria-busy="true"
      aria-label="Loading change password page"
    >
      {/* HEADER */}

      <header className="dashboard-header">
        <Skeleton width="180px" height="24px" />

        <div className="dashboard-header-actions">
          <Skeleton width="36px" height="36px" />
          <Skeleton width="40px" height="36px" />
        </div>
      </header>

      {/* PAGE HEADING */}

      <div className="password-page-heading password-skeleton-heading">
        <Skeleton width="200px" height="28px" />
        <Skeleton width="340px" height="14px" />
      </div>

      <div className="password-page-grid">
        {/* PASSWORD FORM */}

        <section className="password-card">
          <div className="password-card-heading">
            <Skeleton width="24px" height="24px" />

            <div className="password-card-heading-content password-skeleton-heading">
              <Skeleton width="160px" height="20px" />
              <Skeleton width="280px" height="13px" />
            </div>
          </div>

          <div className="change-password-form">
            <div className="password-form-fields">
              {Array.from({ length: 3 }, (_, index) => (
                <div
                  key={index}
                  className="password-form-group"
                >
                  <Skeleton width="130px" height="14px" />

                  <Skeleton
                    width="100%"
                    height="46px"
                    radius="8px"
                  />
                </div>
              ))}
            </div>

            <div className="password-form-actions">
              <Skeleton
                width="90px"
                height="44px"
                radius="8px"
              />

              <Skeleton
                width="170px"
                height="44px"
                radius="8px"
              />
            </div>
          </div>
        </section>

        {/* SECURITY INFORMATION */}

        <aside className="password-security-card">
          <div className="password-security-icon">
            <Skeleton width="28px" height="28px" />
          </div>

          <div className="password-skeleton-heading">
            <Skeleton width="160px" height="20px" />
            <Skeleton width="100%" height="13px" />
            <Skeleton width="75%" height="13px" />
          </div>

          <div className="password-security-list password-skeleton-list">
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="password-skeleton-list-item"
              >
                <Skeleton
                  width="5px"
                  height="5px"
                  radius="50%"
                />

                <Skeleton
                  width={index % 2 === 0 ? "85%" : "95%"}
                  height="14px"
                />
              </div>
            ))}
          </div>

          <div className="password-security-notice">
            <Skeleton width="18px" height="18px" />

            <div className="password-skeleton-notice">
              <Skeleton width="100%" height="12px" />
              <Skeleton width="80%" height="12px" />
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default ChangePasswordPageSkeleton;