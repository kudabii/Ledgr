import {
  Bell,
  ArrowLeftRight,
  UserRound,
  ShieldCheck,
  LockKeyhole,
  ChevronRight,
} from "lucide-react";

import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useAccounts } from "../context/AccountsContext";
import { useNotifications } from "../context/NotificationsContext";

import DashboardHeader from "./DashboardHeader";

const NOTIFICATION_SETTINGS = [
  {
    key: "transactions",
    title: "Transaction notifications",
    description:
      "Receive notifications for deposits, withdrawals, transfers, credits and debits.",
    icon: ArrowLeftRight,
  },
  {
    key: "accountActivity",
    title: "Account activity",
    description:
      "Receive notifications when your profile information is updated.",
    icon: UserRound,
  },
  {
    key: "showBadge",
    title: "Notification badge",
    description:
      "Display the unread notification count on the notification bell.",
    icon: Bell,
  },
];

// REUSABLE SETTINGS TOGGLE

function SettingsToggle({ checked, onChange, label, descriptionId }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-describedby={descriptionId}
      className={`settings-toggle ${
        checked ? "settings-toggle-active" : ""
      }`}
      onClick={() => onChange(!checked)}
    >
      <span className="settings-toggle-thumb" />
    </button>
  );
}

// SETTINGS PAGE

function SettingsPage() {
  const { user } = useAuth();

  const { hasTransactionPin } = useAccounts();

  const {
    getPreferences,
    updatePreferences,
  } = useNotifications();

  const isCustomer =
    user?.role === "individual" ||
    user?.role === "business";

  const pinExists =
    isCustomer && hasTransactionPin(user.accountNumber);

  const recipientId =
    user?.role === "admin"
      ? "admin"
      : user?.accountNumber;

  const preferences = getPreferences(recipientId);

  // UPDATE PREFERENCE

  function handlePreferenceChange(key, value) {
    updatePreferences(recipientId, {
      [key]: value,
    });
  }

  return (
    <main className="settings-page">
      <DashboardHeader title="Account settings" />

      <div className="settings-page-heading">
        <h2 className="settings-page-title">
          Preferences
        </h2>

        <p className="settings-page-description">
          Manage your account preferences and customise
          your Ledgr experience.
        </p>
      </div>

      {/* NOTIFICATION SETTINGS */}

      <section className="settings-card">
        <div className="settings-section-heading">
          <h3 className="settings-section-title">
            Notifications
          </h3>

          <p className="settings-section-description">
            Choose which notifications you want to receive.
          </p>
        </div>

        <div className="settings-options">
          {NOTIFICATION_SETTINGS.map((setting) => {
            const Icon = setting.icon;

            const descriptionId =
              `settings-description-${setting.key}`;

            return (
              <div
                key={setting.key}
                className="settings-option"
              >
                <Icon
                  size={22}
                  className="settings-option-icon"
                  aria-hidden="true"
                />

                <div className="settings-option-content">
                  <h4 className="settings-option-title">
                    {setting.title}
                  </h4>

                  <p
                    id={descriptionId}
                    className="settings-option-description"
                  >
                    {setting.description}
                  </p>
                </div>

                <SettingsToggle
                  checked={preferences[setting.key]}
                  label={setting.title}
                  descriptionId={descriptionId}
                  onChange={(value) =>
                    handlePreferenceChange(
                      setting.key,
                      value
                    )
                  }
                />
              </div>
            );
          })}

          {/* SECURITY NOTIFICATIONS */}

          <div className="settings-option">
            <ShieldCheck
              size={22}
              className="settings-option-icon"
              aria-hidden="true"
            />

            <div className="settings-option-content">
              <h4 className="settings-option-title">
                Security notifications
              </h4>

              <p className="settings-option-description">
                Important alerts about password changes,
                {isCustomer && " transaction PIN changes,"}
                {" "}and account restrictions.
              </p>
            </div>

            <span className="settings-always-enabled">
              Always on
            </span>
          </div>
        </div>
      </section>

      <p className="settings-save-notice">
        Changes are saved automatically.
      </p>

      {/* CUSTOMER SECURITY SETTINGS */}

      {isCustomer && (
        <section className="settings-card settings-security-card">
          <div className="settings-section-heading">
            <h3 className="settings-section-title">
              Security
            </h3>

            <p className="settings-section-description">
              Manage your transaction authorisation settings.
            </p>
          </div>

          <div className="settings-options">
            <Link
              className="settings-option settings-navigation-option"
              to="/dashboard/transaction-pin"
            >
              <LockKeyhole
                size={22}
                className="settings-option-icon"
                aria-hidden="true"
              />

              <div className="settings-option-content">
                <h4 className="settings-option-title">
                  Transaction PIN
                </h4>

                <p className="settings-option-description">
                  {pinExists
                    ? "Change your existing 4-digit transaction PIN."
                    : "Create a 4-digit PIN to authorise transactions."}
                </p>
              </div>

              <div className="settings-navigation-action">
                <span className="settings-navigation-label">
                  {pinExists ? "Change PIN" : "Create PIN"}
                </span>

                <ChevronRight
                  className="settings-navigation-icon"
                  size={18}
                  aria-hidden="true"
                />
              </div>
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}

export default SettingsPage;