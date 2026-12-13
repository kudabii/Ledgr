import Skeleton from "./Skeleton";

function ProfilePageSkeleton({ isAdmin = false }) {
  return (
    <main
      className="profile-page profile-page-skeleton"
      aria-busy="true"
      aria-label="Loading profile"
    >
      {/* HEADER */}

      <header className="dashboard-header">
        <Skeleton width="120px" height="24px" />

        <div className="dashboard-header-actions">
          <Skeleton width="36px" height="36px" />
          <Skeleton width="40px" height="36px" />
        </div>
      </header>

      {/* PAGE HEADING */}

      <div className="profile-page-heading profile-skeleton-heading">
        <Skeleton width="220px" height="28px" />
        <Skeleton width="320px" height="14px" />
      </div>

      {/* PROFILE OVERVIEW */}

      <section className="profile-overview-card">
        <div className="profile-overview-identity">
          <div className="profile-overview-avatar">
            <Skeleton
              width="48px"
              height="48px"
              radius="50%"
            />
          </div>

          <div className="profile-overview-details profile-skeleton-details">
            <Skeleton width="180px" height="22px" />
            <Skeleton width="120px" height="14px" />
            <Skeleton width="200px" height="13px" />
          </div>
        </div>

        {!isAdmin && (
          <Skeleton width="72px" height="26px" />
        )}
      </section>

      <div className="profile-page-grid">

        {/* PERSONAL INFORMATION */}

        <section className="profile-information-card">
          <div className="profile-section-heading profile-skeleton-heading">
            <Skeleton width="180px" height="20px" />
            <Skeleton width="240px" height="13px" />
          </div>

          <div className="profile-form">
            <div className="profile-form-fields">
              {Array.from({ length: 3 }, (_, index) => (
                <div
                  key={index}
                  className="profile-form-group"
                >
                  <Skeleton width="100px" height="14px" />

                  <Skeleton
                    width="100%"
                    height="46px"
                    radius="8px"
                  />
                </div>
              ))}
            </div>

            <div className="profile-form-actions">
              <Skeleton width="90px" height="44px" />
              <Skeleton width="150px" height="44px" />
            </div>
          </div>
        </section>

        {/* ACCOUNT DETAILS */}

        <section className="profile-account-card">
          <div className="profile-section-heading profile-skeleton-heading">
            <Skeleton width="140px" height="20px" />
            <Skeleton width="260px" height="13px" />
          </div>

          <div className="profile-account-details">
            {Array.from(
              { length: isAdmin ? 2 : 3 },
              (_, index) => (
                <div
                  key={index}
                  className="profile-account-detail"
                >
                  <Skeleton width="100px" height="13px" />
                  <Skeleton width="130px" height="16px" />
                </div>
              ),
            )}
          </div>

          <div className="profile-account-notice">
            <Skeleton width="18px" height="18px" />

            <div className="profile-skeleton-notice">
              <Skeleton width="100%" height="13px" />
              <Skeleton width="75%" height="13px" />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default ProfilePageSkeleton;