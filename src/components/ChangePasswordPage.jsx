import { useState, useRef } from "react";
import { Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { delay } from "../utils/delay";
import DashboardHeader from "./DashboardHeader";
import Loader from "./Loader";
import Toast from "./Toast";

const initialFormData = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

// REUSABLE PASSWORD FIELD

function PasswordField({
  name,
  label,
  value,
  onChange,
  disabled,
  autoComplete,
  placeholder,
}) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="form-group password-form-group">
      <label
        htmlFor={name}
        className="form-label password-form-label"
      >
        {label}
      </label>

      <div className="password-field-wrapper">
        <input
          id={name}
          name={name}
          type={isVisible ? "text" : "password"}
          className="form-input password-form-input"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          required
        />

        <button
          type="button"
          className="password-visibility-button"
          onClick={() => setIsVisible((previous) => !previous)}
          aria-label={`${isVisible ? "Hide" : "Show"} ${label.toLowerCase()}`}
          disabled={disabled}
        >
          {isVisible ? (
            <EyeOff size={19} aria-hidden="true" />
          ) : (
            <Eye size={19} aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}

// CHANGE PASSWORD PAGE

function ChangePasswordPage() {
  const { changePassword } = useAuth();

  const [formData, setFormData] = useState(initialFormData);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const saveLock = useRef(false);

  const {
    currentPassword,
    newPassword,
    confirmPassword,
  } = formData;

  const hasInput = Object.values(formData).some(
    (value) => value.length > 0
  );

  const isFormComplete = Object.values(formData).every(
    (value) => value.trim().length > 0
  );

  // HANDLE INPUT CHANGES

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // DISPLAY FEEDBACK

  function showMessage(text, type) {
    setMessage(text);
    setMessageType(type);
  }

  // RESET FORM

  function handleReset() {
    setFormData(initialFormData);
    setMessage("");
  }

  // VALIDATE AND UPDATE PASSWORD

  async function handleSubmit(event) {
    event.preventDefault();

    if (saveLock.current || !isFormComplete) return;

    if (newPassword.length < 8) {
      showMessage(
        "Your new password must contain at least 8 characters.",
        "error"
      );
      return;
    }

    if (newPassword === currentPassword) {
      showMessage(
        "Your new password must be different from your current password.",
        "error"
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      showMessage("Your new passwords do not match.", "error");
      return;
    }

    saveLock.current = true;
    setIsSaving(true);
    setMessage("");

    try {
      await delay(800);

      const result = changePassword(
        currentPassword,
        newPassword
      );

      if (!result.success) {
        showMessage(result.message, "error");
        return;
      }

      setFormData(initialFormData);

      showMessage(
        result.message || "Password changed successfully.",
        "success"
      );
    } catch {
      showMessage(
        "Unable to change your password. Please try again.",
        "error"
      );
    } finally {
      saveLock.current = false;
      setIsSaving(false);
    }
  }

  return (
    <main className="change-password-page">
      <DashboardHeader title="Change password" />

      <div className="password-page-heading">
        <h2 className="password-page-title">
          Account security
        </h2>

        <p className="password-page-description">
          Update your password to keep your account secure.
        </p>
      </div>

      <div className="password-page-grid">
        {/* PASSWORD FORM */}

        <section className="password-card">
          <div className="password-card-heading">
            <LockKeyhole
              size={24}
              className="password-card-icon"
              aria-hidden="true"
            />

            <div className="password-card-heading-content">
              <h3 className="password-card-title">
                Update password
              </h3>

              <p className="password-card-description">
                Enter your current password and choose a new one.
              </p>
            </div>
          </div>

          <form
            className="change-password-form"
            onSubmit={handleSubmit}
            aria-busy={isSaving}
          >
            <div className="password-form-fields">
              <PasswordField
                name="currentPassword"
                label="Current password"
                value={currentPassword}
                onChange={handleChange}
                placeholder="Enter current password"
                autoComplete="current-password"
                disabled={isSaving}
              />

              <PasswordField
                name="newPassword"
                label="New password"
                value={newPassword}
                onChange={handleChange}
                placeholder="Enter new password"
                autoComplete="new-password"
                disabled={isSaving}
              />

              <PasswordField
                name="confirmPassword"
                label="Confirm new password"
                value={confirmPassword}
                onChange={handleChange}
                placeholder="Confirm new password"
                autoComplete="new-password"
                disabled={isSaving}
              />
            </div>

            <div className="password-form-actions">
              <button
                type="button"
                className="btn btn-secondary password-reset-button"
                onClick={handleReset}
                disabled={!hasInput || isSaving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="btn password-save-button"
                disabled={!isFormComplete || isSaving}
              >
                {isSaving ? (
                  <Loader size={18} />
                ) : (
                  <LockKeyhole size={18} aria-hidden="true" />
                )}

                <span className="password-save-label">
                  {isSaving ? "Updating..." : "Update password"}
                </span>
              </button>
            </div>
          </form>
        </section>

        {/* SECURITY INFORMATION */}

        <aside className="password-security-card">
          <ShieldCheck
            size={28}
            className="password-security-icon"
            aria-hidden="true"
          />

          <h3 className="password-security-title">
            Password security
          </h3>

          <p className="password-security-description">
            A strong password helps protect your account
            from unauthorised access.
          </p>

          <ul className="password-security-list">
            <li className="password-security-item">
              Use at least 8 characters.
            </li>

            <li className="password-security-item">
              Use a combination of letters, numbers and symbols.
            </li>

            <li className="password-security-item">
              Avoid easily guessed personal information.
            </li>

            <li className="password-security-item">
              Never share your password with anyone.
            </li>
          </ul>

          <div className="password-security-notice">
            <ShieldCheck size={18} aria-hidden="true" />

            <p className="password-security-notice-text">
              You will receive a security notification whenever
              your password is changed.
            </p>
          </div>
        </aside>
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

export default ChangePasswordPage;