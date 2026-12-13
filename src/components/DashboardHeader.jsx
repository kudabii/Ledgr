import ProfileDropdown from "./ProfileDropdown";
import NotificationDropdown from "./NotificationDropdown";

function DashboardHeader({ title, description }) {
  return (
    <header className="dashboard-header">
      <div className="dashboard-header-heading">
        <h1 className="dashboard-header-title">
          {title}
        </h1>

        {description && (
          <p className="dashboard-header-description">
            {description}
          </p>
        )}
      </div>

      <div className="dashboard-header-actions">
        <NotificationDropdown />
        <ProfileDropdown />
      </div>
    </header>
  );
}

export default DashboardHeader;