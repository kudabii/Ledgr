import { useState } from "react";
import { ShieldCheck, Eye, EyeOff } from "lucide-react";
import { isValidTransactionPin } from "../utils/transactionPin";
import Loader from "./Loader";

function TransactionPin({
  mode = "verify",
  isProcessing = false,
  onSubmit,
  onCancel,
}) {
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [message, setMessage] = useState("");

  const isCreating = mode === "create";

  // FORMAT PIN INPUT

  function formatPin(value) {
    return value.replace(/\D/g, "").slice(0, 4);
  }

  // HANDLE PIN SUBMISSION

  function handleSubmit(event) {
    event.preventDefault();

    if (isProcessing) return;

    setMessage("");

    if (!isValidTransactionPin(pin)) {
      return setMessage("Enter a valid 4-digit transaction PIN.");
    }

    if (isCreating && pin !== confirmPin) {
      return setMessage("Transaction PINs do not match.");
    }

    onSubmit(pin, confirmPin);
  }

  return (
    <section
      className="transaction-pin"
      aria-busy={isProcessing}
    >
      {/* PIN HEADER */}

      <header className="transaction-pin-header">
        <div className="transaction-pin-indicator">
          <ShieldCheck
            className="transaction-pin-icon"
            size={26}
            aria-hidden="true"
          />
        </div>

        <h2 className="transaction-pin-title">
          {isCreating
            ? "Create transaction PIN"
            : "Authorise transaction"}
        </h2>

        <p className="transaction-pin-description">
          {isCreating
            ? "Create a 4-digit PIN to authorise your transactions."
            : "Enter your 4-digit PIN to complete this transaction."}
        </p>
      </header>

      {/* PIN FORM */}

      <form
        className="transaction-pin-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="form-group transaction-pin-group">
          <label
            className="form-label"
            htmlFor="transaction-pin"
          >
            {isCreating ? "Create PIN" : "Transaction PIN"}
          </label>

          <div className="transaction-pin-input-wrapper">
            <input
              className="form-input transaction-pin-input"
              id="transaction-pin"
              type={showPin ? "text" : "password"}
              inputMode="numeric"
              autoComplete="off"
              placeholder="Enter 4-digit PIN"
              maxLength={4}
              value={pin}
              disabled={isProcessing}
              onChange={(event) => {
                setPin(formatPin(event.target.value));
                setMessage("");
              }}
            />

            <button
              className="transaction-pin-visibility"
              type="button"
              disabled={isProcessing}
              aria-label={showPin ? "Hide PIN" : "Show PIN"}
              aria-pressed={showPin}
              onClick={() => setShowPin((previous) => !previous)}
            >
              {showPin ? (
                <EyeOff
                  className="transaction-pin-visibility-icon"
                  size={18}
                />
              ) : (
                <Eye
                  className="transaction-pin-visibility-icon"
                  size={18}
                />
              )}
            </button>
          </div>
        </div>

        {/* CONFIRM NEW PIN */}

        {isCreating && (
          <div className="form-group transaction-pin-group">
            <label
              className="form-label"
              htmlFor="confirm-transaction-pin"
            >
              Confirm PIN
            </label>

            <input
              className="form-input transaction-pin-input"
              id="confirm-transaction-pin"
              type={showPin ? "text" : "password"}
              inputMode="numeric"
              autoComplete="off"
              placeholder="Re-enter your PIN"
              maxLength={4}
              value={confirmPin}
              disabled={isProcessing}
              onChange={(event) => {
                setConfirmPin(formatPin(event.target.value));
                setMessage("");
              }}
            />
          </div>
        )}

        {/* VALIDATION FEEDBACK */}

        {message && (
          <p
            className="feedback-message feedback-error transaction-pin-error"
            role="alert"
          >
            {message}
          </p>
        )}

        {/* PIN ACTIONS */}

        <div className="form-actions transaction-pin-actions">
          <button
            className={`btn btn-primary transaction-pin-submit ${
              isProcessing ? "btn-loading" : ""
            }`}
            type="submit"
            disabled={isProcessing}
          >
            {isProcessing && <Loader size={18} />}

            <span className="transaction-pin-submit-label">
              {isProcessing
                ? "Processing..."
                : isCreating
                  ? "Create PIN"
                  : "Authorise transaction"}
            </span>
          </button>

          <button
            className="btn btn-secondary transaction-pin-cancel"
            type="button"
            onClick={onCancel}
            disabled={isProcessing}
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

export default TransactionPin;