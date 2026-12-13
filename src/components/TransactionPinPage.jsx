import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  Eye,
  EyeOff,
  LockKeyhole,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useAccounts } from "../context/AccountsContext";
import { isValidTransactionPin } from "../utils/transactionPin";
import { delay } from "../utils/delay";

import DashboardHeader from "../components/DashboardHeader";
import Loader from "../components/Loader";

function PinInput({
  id,
  label,
  value,
  onChange,
  disabled,
}) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="form-group pin-settings-field">
      <label className="form-label" htmlFor={id}>
        {label}
      </label>

      <div className="pin-settings-input-wrapper">
        <input
          className="form-input pin-settings-input"
          id={id}
          type={isVisible ? "text" : "password"}
          inputMode="numeric"
          autoComplete="off"
          placeholder="Enter 4-digit PIN"
          maxLength={4}
          value={value}
          disabled={disabled}
          onChange={(event) =>
            onChange(
              event.target.value
                .replace(/\D/g, "")
                .slice(0, 4),
            )
          }
        />

        <button
          className="pin-settings-visibility"
          type="button"
          disabled={disabled}
          aria-label={`${isVisible ? "Hide" : "Show"} ${label}`}
          aria-pressed={isVisible}
          onClick={() =>
            setIsVisible((previous) => !previous)
          }
        >
          {isVisible ? (
            <EyeOff
              className="pin-settings-visibility-icon"
              size={18}
            />
          ) : (
            <Eye
              className="pin-settings-visibility-icon"
              size={18}
            />
          )}
        </button>
      </div>
    </div>
  );
}

function TransactionPinPage() {
  const { user } = useAuth();

  const {
    getAccount,
    hasTransactionPin,
    createTransactionPin,
    changeTransactionPin,
  } = useAccounts();

  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const submissionLock = useRef(false);

  const account = getAccount(user.accountNumber);

  const pinExists = hasTransactionPin(
    user.accountNumber,
  );

  const isRestricted =
    !account || account.status !== "active";

  // CLEAR FEEDBACK

  function clearMessage() {
    setMessage("");
    setMessageType("");
  }

  // DISPLAY FEEDBACK

  function showMessage(message, type) {
    setMessage(message);
    setMessageType(type);
  }

  // RESET PIN FIELDS

  function resetFields() {
    setCurrentPin("");
    setNewPin("");
    setConfirmPin("");
  }

  // CREATE OR CHANGE TRANSACTION PIN

  async function handleSubmit(event) {
    event.preventDefault();

    if (submissionLock.current) return;

    clearMessage();

    if (isRestricted) {
      return showMessage(
        "Your account is currently restricted.",
        "error",
      );
    }

    // VALIDATE CURRENT PIN

    if (
      pinExists &&
      !isValidTransactionPin(currentPin)
    ) {
      return showMessage(
        "Enter your current 4-digit transaction PIN.",
        "error",
      );
    }

    // VALIDATE NEW PIN

    if (!isValidTransactionPin(newPin)) {
      return showMessage(
        "Your new PIN must contain exactly 4 digits.",
        "error",
      );
    }

    if (newPin !== confirmPin) {
      return showMessage(
        "Transaction PINs do not match.",
        "error",
      );
    }

    if (pinExists && currentPin === newPin) {
      return showMessage(
        "Your new PIN must be different from your current PIN.",
        "error",
      );
    }

    submissionLock.current = true;
    setIsProcessing(true);

    try {
      await delay(800);

      const result = pinExists
        ? await changeTransactionPin(
            user.accountNumber,
            currentPin,
            newPin,
            confirmPin,
          )
        : await createTransactionPin(
            user.accountNumber,
            newPin,
            confirmPin,
          );

      if (!result.success) {
        return showMessage(result.message, "error");
      }

      resetFields();

      showMessage(
        pinExists
          ? "Transaction PIN changed successfully."
          : "Transaction PIN created successfully.",
        "success",
      );
    } catch {
      showMessage(
        "Unable to update your transaction PIN. Please try again.",
        "error",
      );
    } finally {
      submissionLock.current = false;
      setIsProcessing(false);
    }
  }

  return (
    <main className="transaction-pin-page">
      <DashboardHeader
        title="Transaction PIN"
        description="Manage how you authorise transactions on your account."
      />

      <div className="pin-settings-content">
        <Link
          className="back-to-dashboard"
          to="/dashboard/settings"
        >
          <ArrowLeft
            className="back-icon"
            size={18}
          />
          Back to settings
        </Link>

        <div className="pin-settings-layout">
          {/* PIN MANAGEMENT CARD */}

          <section className="pin-settings-card">
            <header className="pin-settings-header">
              <div className="pin-settings-header-icon">
                <LockKeyhole
                  className="pin-settings-lock-icon"
                  size={24}
                  aria-hidden="true"
                />
              </div>

              <div className="pin-settings-heading">
                <h2 className="section-title">
                  {pinExists
                    ? "Change transaction PIN"
                    : "Create transaction PIN"}
                </h2>

                <p className="section-description">
                  {pinExists
                    ? "Update your existing transaction PIN."
                    : "Set a 4-digit PIN to authorise your transactions."}
                </p>
              </div>
            </header>

            {isRestricted && (
              <p
                className="feedback-message feedback-error"
                role="alert"
              >
                Transaction PIN management is unavailable
                while your account is restricted.
              </p>
            )}

            <form
              className="pin-settings-form"
              onSubmit={handleSubmit}
              noValidate
              aria-busy={isProcessing}
            >
              {pinExists && (
                <PinInput
                  id="current-transaction-pin"
                  label="Current PIN"
                  value={currentPin}
                  disabled={isProcessing || isRestricted}
                  onChange={(value) => {
                    setCurrentPin(value);
                    clearMessage();
                  }}
                />
              )}

              <PinInput
                id="new-transaction-pin"
                label={pinExists ? "New PIN" : "Create PIN"}
                value={newPin}
                disabled={isProcessing || isRestricted}
                onChange={(value) => {
                  setNewPin(value);
                  clearMessage();
                }}
              />

              <PinInput
                id="confirm-new-transaction-pin"
                label="Confirm PIN"
                value={confirmPin}
                disabled={isProcessing || isRestricted}
                onChange={(value) => {
                  setConfirmPin(value);
                  clearMessage();
                }}
              />

              {message && (
                <p
                  className={`feedback-message feedback-${messageType}`}
                  role={
                    messageType === "error"
                      ? "alert"
                      : "status"
                  }
                >
                  {message}
                </p>
              )}

              <div className="pin-settings-actions">
                <button
                  className={`btn btn-primary pin-settings-submit ${
                    isProcessing ? "btn-loading" : ""
                  }`}
                  type="submit"
                  disabled={isProcessing || isRestricted}
                >
                  {isProcessing && <Loader size={18} />}

                  <span className="pin-settings-submit-label">
                    {isProcessing
                      ? "Processing..."
                      : pinExists
                        ? "Change PIN"
                        : "Create PIN"}
                  </span>
                </button>
              </div>
            </form>
          </section>

          {/* SECURITY INFORMATION */}

          <aside className="pin-security-card">
            <ShieldCheck
              className="pin-security-icon"
              size={26}
              aria-hidden="true"
            />

            <h3 className="pin-security-title">
              Keep your PIN secure
            </h3>

            <p className="pin-security-description">
              Your transaction PIN is required to authorise
              banking operations.
            </p>

            <ul className="pin-security-list">
              <li className="pin-security-item">
                Never share your PIN with anyone.
              </li>

              <li className="pin-security-item">
                Avoid easily guessed combinations.
              </li>

              <li className="pin-security-item">
                Use a PIN that is different from your
                other accounts.
              </li>

              <li className="pin-security-item">
                Change your PIN if you suspect someone
                else knows it.
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default TransactionPinPage;