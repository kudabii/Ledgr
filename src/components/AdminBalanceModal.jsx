import { useState, useRef, useEffect } from "react";
import { X, ArrowDownLeft, ArrowUpRight } from "lucide-react";

import { useAccounts } from "../context/AccountsContext";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../utils/transactionUtils";
import { delay } from "../utils/delay";

import Loader from "./Loader";
import CurrencyInput from "./CurrencyInput";

function AdminBalanceModal({
  account,
  operation,
  onClose,
  onSuccess,
}) {
  const { updateBalance } = useAccounts();
  const { user } = useAuth();

  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const dialogRef = useRef(null);
  const transactionLock = useRef(false);

  const isCredit = operation === "credit";

  const isValidAmount =
    amount !== "" &&
    Number.isFinite(Number(amount)) &&
    Number(amount) > 0;

  // OPEN MODAL

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  // CLOSE MODAL

  function handleClose() {
    if (transactionLock.current) return;

    onClose();
  }

  // UPDATE BALANCE

  async function handleSubmit(event) {
    event.preventDefault();

    if (transactionLock.current || !isValidAmount) return;

    transactionLock.current = true;
    setIsProcessing(true);
    setError("");

    try {
      await delay(800);

      const result = updateBalance(
        account.accountNumber,
        amount,
        operation,
        "admin",
        user,
      );

      if (!result.success) {
        setError(result.message);
        return;
      }

      onSuccess(result.message);
      onClose();
    } catch {
      setError("Unable to update balance. Please try again.");
    } finally {
      transactionLock.current = false;
      setIsProcessing(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={`admin-balance-modal ${
        isProcessing ? "admin-balance-modal-processing" : ""
      }`}
      aria-labelledby="admin-balance-modal-title"
      aria-busy={isProcessing}
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
    >
      <div className="admin-balance-modal-header">
        <h2
          id="admin-balance-modal-title"
          className="admin-balance-modal-title"
        >
          {isCredit ? "Credit Account" : "Debit Account"}
        </h2>

        <button
          type="button"
          className="admin-modal-close-button"
          aria-label="Close modal"
          onClick={handleClose}
          disabled={isProcessing}
        >
          <X
            size={20}
            className="admin-modal-close-icon"
          />
        </button>
      </div>

      <form
        className="admin-balance-form"
        onSubmit={handleSubmit}
      >
        <div className="admin-selected-customer">
          <h3 className="admin-selected-customer-name">
            {account.name}
          </h3>

          <p className="admin-selected-account-number">
            {account.accountNumber}
          </p>
        </div>

        <div className="selected-customer-details">
          <span className="selected-customer-label">
            Current balance
          </span>

          <strong className="selected-customer-balance">
            {formatCurrency(account.balance)}
          </strong>
        </div>

        {/* TRANSACTION AMOUNT */}

        <div className="form-group">
          <label
            htmlFor="adminAmount"
            className="form-label"
          >
            Amount (₦)
          </label>

          <CurrencyInput
            id="adminAmount"
            className="admin-amount-input"
            placeholder="Enter amount"
            value={amount}
            disabled={isProcessing}
            onChange={(value) => {
              setAmount(value);
              setError("");
            }}
            required
          />
        </div>

        {error && (
          <p
            className="form-feedback text-error"
            role="alert"
          >
            {error}
          </p>
        )}

        <div className="form-actions admin-modal-actions">
          <button
            type="button"
            className="btn btn-secondary admin-modal-cancel"
            onClick={handleClose}
            disabled={isProcessing}
          >
            Cancel
          </button>

          <button
            type="submit"
            className={`btn btn-${operation} admin-modal-confirm ${
              isProcessing ? "btn-loading" : ""
            }`}
            disabled={!isValidAmount || isProcessing}
          >
            {isProcessing ? (
              <Loader
                size={16}
                text="Processing..."
                className="admin-balance-loader"
              />
            ) : (
              <>
                {isCredit ? (
                  <ArrowDownLeft
                    size={16}
                    className="admin-action-icon"
                  />
                ) : (
                  <ArrowUpRight
                    size={16}
                    className="admin-action-icon"
                  />
                )}

                <span className="admin-action-label">
                  {isCredit
                    ? "Confirm Credit"
                    : "Confirm Debit"}
                </span>
              </>
            )}
          </button>
        </div>
      </form>
    </dialog>
  );
}

export default AdminBalanceModal;