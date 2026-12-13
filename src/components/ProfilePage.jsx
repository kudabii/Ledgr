import { useState, useRef } from "react";
import { UserRound, Building2, ShieldCheck, Save } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { delay } from "../utils/delay";

import DashboardHeader from "./DashboardHeader";
import Loader from "./Loader";
import Toast from "./Toast";

const ROLE_LABELS = {
  admin: "Administrator",
  individual: "Personal account",
  business: "Business account",
};

function ProfilePage() {
  const { getProfile, updateProfile } = useAuth();

  const profile = getProfile();

  const [formData, setFormData] = useState(() => ({
    name: profile?.name || "",
    email: profile?.email || "",
    phone: profile?.phone || "",
  }));

  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const saveLock = useRef(false);

  if (!profile) {
    return (
      <main className="profile-page">
        <DashboardHeader title="My profile" />

        <p className="profile-unavailable">
          Profile information is unavailable.
        </p>
      </main>
    );
  }

  const isAdmin = profile.role === "admin";
  const isBusiness = profile.role === "business";
  const isSuspended = profile.status === "suspended";

  const ProfileIcon = isAdmin
    ? ShieldCheck
    : isBusiness
      ? Building2
      : UserRound;

  const hasChanges =
    formData.name !== profile.name ||
    formData.email !== profile.email ||
    formData.phone !== profile.phone;

  // UPDATE FORM FIELD

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // RESET FORM

  function handleReset() {
    setFormData({
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
    });
  }

  // SAVE PROFILE

  async function handleSubmit(event) {
    event.preventDefault();

    if (saveLock.current || !hasChanges || isSuspended) {
      return;
    }

    saveLock.current = true;
    setIsSaving(true);
    setMessage("");

    try {
      await delay(800);

      const result = updateProfile(formData);

      setMessage(result.message);
      setMessageType(result.success ? "success" : "error");

      if (result.success) {
        setFormData(result.profile);
      }
    } catch {
      setMessage("Unable to update profile. Please try again.");
      setMessageType("error");
    } finally {
      saveLock.current = false;
      setIsSaving(false);
    }
  }

  return (
    <main className="profile-page">
      <DashboardHeader title="My profile" />

      <div className="profile-page-heading">
        <h2 className="profile-page-title">
          Profile information
        </h2>

        <p className="profile-page-description">
          View and manage your account information.
        </p>
      </div>

      {/* PROFILE OVERVIEW */}

      <section className="profile-overview-card">
        <div className="profile-overview-identity">
          <div className="profile-overview-avatar">
            <ProfileIcon
              size={36}
              className="profile-overview-icon"
              aria-hidden="true"
            />
          </div>

          <div className="profile-overview-details">
            <h3 className="profile-overview-name">
              {profile.name}
            </h3>

            <p className="profile-overview-role">
              {ROLE_LABELS[profile.role]}
            </p>

            <p className="profile-overview-email">
              {profile.email || "No email address added"}
            </p>
          </div>
        </div>

        {!isAdmin && (
          <span
            className={`account-status status-${profile.status}`}
          >
            {profile.status}
          </span>
        )}
      </section>

      <div className="profile-page-grid">

        {/* EDITABLE INFORMATION */}

        <section className="profile-information-card">
          <div className="profile-section-heading">
            <h3 className="profile-section-title">
              {isBusiness
                ? "Business information"
                : "Personal information"}
            </h3>

            <p className="profile-section-description">
              Update your name and contact details.
            </p>
          </div>

          <form
            className="profile-form"
            onSubmit={handleSubmit}
            aria-busy={isSaving}
          >
            <div className="profile-form-fields">
              <div className="form-group profile-form-group">
                <label
                  className="form-label profile-form-label"
                  htmlFor="profile-name"
                >
                  {isBusiness ? "Business name" : "Full name"}
                </label>

                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  className="form-input profile-form-input"
                  value={formData.name}
                  onChange={handleChange}
                  autoComplete={isBusiness ? "organization" : "name"}
                  minLength={2}
                  maxLength={100}
                  disabled={isSaving || isSuspended}
                  required
                />
              </div>

              <div className="form-group profile-form-group">
                <label
                  className="form-label profile-form-label"
                  htmlFor="profile-email"
                >
                  Email address
                </label>

                <input
                  id="profile-email"
                  name="email"
                  type="email"
                  className="form-input profile-form-input"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  disabled={isSaving || isSuspended}
                  required
                />
              </div>

              <div className="form-group profile-form-group">
                <label
                  className="form-label profile-form-label"
                  htmlFor="profile-phone"
                >
                  Phone number
                </label>

                <input
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  className="form-input profile-form-input"
                  placeholder="Enter your phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  autoComplete="tel"
                  disabled={isSaving || isSuspended}
                  required
                />
              </div>
            </div>

            {/* FORM ACTIONS */}

            <div className="profile-form-actions">
              <button
                type="button"
                className="btn btn-secondary profile-reset-button"
                onClick={handleReset}
                disabled={!hasChanges || isSaving || isSuspended}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="btn profile-save-button"
                disabled={!hasChanges || isSaving || isSuspended}
              >
                {isSaving ? (
                  <Loader size={18} />
                ) : (
                  <Save
                    size={18}
                    className="profile-save-icon"
                    aria-hidden="true"
                  />
                )}

                <span className="profile-save-label">
                  {isSaving ? "Saving..." : "Save changes"}
                </span>
              </button>
            </div>
          </form>
        </section>

        {/* READ-ONLY ACCOUNT DETAILS */}

        <section className="profile-account-card">
          <div className="profile-section-heading">
            <h3 className="profile-section-title">
              Account details
            </h3>

            <p className="profile-section-description">
              Information associated with your account.
            </p>
          </div>

          <dl className="profile-account-details">
            <div className="profile-account-detail">
              <dt className="profile-account-label">
                {isAdmin ? "Username" : "Account number"}
              </dt>

              <dd className="profile-account-value">
                {isAdmin
                  ? profile.username
                  : profile.accountNumber}
              </dd>
            </div>

            <div className="profile-account-detail">
              <dt className="profile-account-label">
                Account type
              </dt>

              <dd className="profile-account-value">
                {ROLE_LABELS[profile.role]}
              </dd>
            </div>

            {!isAdmin && (
              <div className="profile-account-detail">
                <dt className="profile-account-label">
                  Account status
                </dt>

                <dd className="profile-account-value">
                  <span
                    className={`account-status status-${profile.status}`}
                  >
                    {profile.status}
                  </span>
                </dd>
              </div>
            )}
          </dl>

          <div className="profile-account-notice">
            <ShieldCheck
              size={18}
              className="profile-account-notice-icon"
              aria-hidden="true"
            />

            <p className="profile-account-notice-text">
              These account details cannot be changed from
              your profile.
            </p>
          </div>
        </section>
      </div>

      {message && (
        <Toast
          message={message}
          type={messageType}
          onClose={() => setMessage("")}
        />
      )}
    </main>
  );
}

export default ProfilePage;