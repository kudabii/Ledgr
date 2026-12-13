import { useState, useRef, useEffect } from "react";
import {
  Plus,
  ArrowDownToLine,
  ArrowUpRight,
  X,
} from "lucide-react";

import { useAccounts } from "../context/AccountsContext";
import { validateTransactionLimit } from "../utils/TransactionLimits";
import { calculateTransactionFee } from "../utils/transactionFees";
import { delay } from "../utils/delay";

import useDebounce from "../hooks/useDebounce";

import TransactionSummary from "./TransactionSummary";
import TransactionReceipt from "./TransactionReceipt";
import Dropdown from "./Dropdown";
import Loader from "./Loader";

const BANK_OPTIONS = [
  { value: "Ledgr", label: "Ledgr" },
];

function BankingOperations({
  account,
  selectedBeneficiary,
  onBeneficiaryHandled,
  showActions = true,
}) {
  const { deposit, withdraw, transfer, getAccount } = useAccounts();

  const [operation, setOperation] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [recipientNumber, setRecipientNumber] = useState("");
  const [recipientBank, setRecipientBank] = useState("");
  const [showSummary, setShowSummary] = useState(false);
  const [messageType, setMessageType] = useState("");
  const [completedTransaction, setCompletedTransaction] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const dialogRef = useRef(null);
  const transactionLock = useRef(false);

  const isRestricted = account.status !== "active";

  // RECIPIENT VERIFICATION

  const debouncedRecipientNumber = useDebounce(
    recipientNumber,
    500,
  );

  const isVerifyingRecipient =
    recipientBank === "Ledgr" &&
    recipientNumber.length === 10 &&
    recipientNumber !== debouncedRecipientNumber;

  const recipient =
    recipientBank === "Ledgr" &&
    recipientNumber.length === 10 &&
    !isVerifyingRecipient
      ? getAccount(debouncedRecipientNumber)
      : null;

  const isValidRecipient =
    recipient &&
    recipient.accountNumber !== account.accountNumber &&
    recipient.status === "active";

  const transactionType =
    operation === "transfer"
      ? "internal-transfer"
      : operation;

  const isModalOpen = Boolean(
    operation || completedTransaction,
  );

  const bankingActions = [
    {
      type: "transfer",
      label: "Transfer",
      icon: ArrowUpRight,
    },
    {
      type: "deposit",
      label: "Deposit",
      icon: Plus,
    },
    {
      type: "withdraw",
      label: "Withdraw",
      icon: ArrowDownToLine,
    },
  ];

  // HANDLE QUICK TRANSFER SELECTION

  useEffect(() => {
    if (!selectedBeneficiary) return;

    if (!isRestricted && !transactionLock.current) {
      setOperation("transfer");
      setAmount("");
      setMessage("");
      setMessageType("");
      setRecipientNumber(selectedBeneficiary.accountNumber);
      setRecipientBank(selectedBeneficiary.bank);
      setShowSummary(false);
      setCompletedTransaction(null);
    }

    onBeneficiaryHandled?.();
  }, [
    selectedBeneficiary,
    isRestricted,
    onBeneficiaryHandled,
  ]);

  // CONTROL TRANSACTION MODAL

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (isModalOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isModalOpen && dialog.open) {
      dialog.close();
    }
  }, [isModalOpen]);

  // SELECT OPERATION

  function selectOperation(type) {
    if (transactionLock.current) return;

    setOperation(type);
    setAmount("");
    setMessage("");
    setMessageType("");
    setRecipientNumber("");
    setRecipientBank("");
    setShowSummary(false);
    setCompletedTransaction(null);
  }

  // CLOSE MODAL

  function handleCloseModal() {
    if (transactionLock.current) return;

    selectOperation("");
  }

  // DISPLAY ERROR

  function showError(message) {
    setMessage(message);
    setMessageType("error");
  }

  // REVIEW TRANSACTION

  function handleSubmit(event) {
    event.preventDefault();

    if (transactionLock.current) return;

    setMessage("");
    setMessageType("");

    const value = Number(amount);

    if (isRestricted) {
      return showError(`Your account is ${account.status}`);
    }

    if (!Number.isFinite(value) || value <= 0) {
      return showError("Enter a valid amount");
    }

    // VALIDATE RECIPIENT

    if (operation === "transfer") {
      if (recipientBank !== "Ledgr") {
        return showError("Select recipient bank");
      }

      if (isVerifyingRecipient) {
        return showError("Please wait for account verification");
      }

      if (!isValidRecipient) {
        return showError("Invalid recipient account");
      }
    }

    // VALIDATE TRANSACTION LIMIT

    const limitResult = validateTransactionLimit(
      account,
      operation,
      value,
    );

    if (!limitResult.success) {
      return showError(limitResult.message);
    }

    // VALIDATE AVAILABLE BALANCE

    const fee = calculateTransactionFee(
      transactionType,
      value,
    );

    const total = value + fee;

    if (operation !== "deposit" && total > account.balance) {
      return showError("Insufficient balance");
    }

    setShowSummary(true);
  }

  // EXECUTE TRANSACTION

  async function handleConfirm() {
    if (transactionLock.current || !showSummary) return;

    if (isRestricted) {
      return showError(`Your account is ${account.status}`);
    }

    transactionLock.current = true;
    setIsProcessing(true);
    setMessage("");
    setMessageType("");

    try {
      const processingDelay =
        operation === "transfer" ? 1000 : 800;

      await delay(processingDelay);

      let result;

      if (operation === "deposit") {
        result = deposit(account.accountNumber, amount);
      } else if (operation === "withdraw") {
        result = withdraw(account.accountNumber, amount);
      } else if (operation === "transfer") {
        result = transfer(
          account.accountNumber,
          recipientNumber,
          amount,
        );
      } else {
        return;
      }

      setShowSummary(false);

      if (!result.success) {
        return showError(result.message);
      }

      // STORE COMPLETED TRANSACTION

      setCompletedTransaction(result.transaction);

      setMessage("");
      setMessageType("");
      setAmount("");
      setRecipientNumber("");
      setRecipientBank("");
      setOperation("");
    } catch {
      setShowSummary(false);

      showError(
        "Unable to complete transaction. Please try again.",
      );
    } finally {
      transactionLock.current = false;
      setIsProcessing(false);
    }
  }

  // CANCEL TRANSACTION SUMMARY

  function handleCancelSummary() {
    if (transactionLock.current) return;

    setShowSummary(false);
  }

  return (
    <section className="banking-operations">
      {showActions && (
        <div className="banking-actions">
          {bankingActions.map(({ type, label, icon: Icon }) => (
            <button
              key={type}
              className={`btn banking-action banking-action-${type}`}
              type="button"
              disabled={isRestricted || isProcessing}
              onClick={() => selectOperation(type)}
            >
              <Icon
                className="banking-action-icon"
                size={18}
              />

              <span className="banking-action-label">
                {label}
              </span>
            </button>
          ))}
        </div>
      )}

      <dialog
        className={`banking-modal ${
          isProcessing ? "banking-modal-processing" : ""
        }`}
        ref={dialogRef}
        aria-label="Banking transaction"
        aria-busy={isProcessing}
        onCancel={(event) => {
          event.preventDefault();
          handleCloseModal();
        }}
      >
        <div className="banking-modal-content">
          <div className="banking-modal-header">
            <button
              className="modal-close-button"
              type="button"
              onClick={handleCloseModal}
              disabled={isProcessing}
              aria-label="Close transaction"
            >
              <X
                className="modal-close-icon"
                size={22}
              />
            </button>
          </div>

          {operation && isRestricted && (
            <p
              className="feedback-message feedback-error"
              role="alert"
            >
              Your account is {account.status}. Banking
              operations are currently unavailable.
            </p>
          )}

          {operation && !isRestricted && !showSummary && (
            <form
              className="banking-form"
              onSubmit={handleSubmit}
            >
              <h2 className="form-title">
                {operation === "deposit"
                  ? "Deposit Money"
                  : operation === "withdraw"
                    ? "Withdraw Money"
                    : "Transfer Money"}
              </h2>

              {operation === "transfer" && (
                <div className="transfer-fields">
                  <div className="form-group">
                    <span className="form-label">
                      Recipient Bank
                    </span>

                    <Dropdown
                      options={BANK_OPTIONS}
                      value={recipientBank}
                      placeholder="Select recipient bank"
                      className="recipient-bank-dropdown"
                      ariaLabel="Recipient bank"
                      onChange={(value) => {
                        setRecipientBank(value);
                        setMessage("");
                        setMessageType("");
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label
                      className="form-label"
                      htmlFor="recipientNumber"
                    >
                      Recipient Account Number
                    </label>

                    <input
                      className="form-input"
                      id="recipientNumber"
                      type="text"
                      placeholder="Recipient account number"
                      value={recipientNumber}
                      onChange={(event) => {
                        setRecipientNumber(
                          event.target.value
                            .replace(/\D/g, "")
                            .slice(0, 10),
                        );

                        setMessage("");
                        setMessageType("");
                      }}
                      inputMode="numeric"
                      maxLength={10}
                      pattern="[0-9]{10}"
                      required
                    />

                    {recipientBank &&
                      recipientNumber.length === 10 && (
                        <div
                          className="recipient-verification"
                          aria-live="polite"
                        >
                          {isVerifyingRecipient ? (
                            <Loader
                              size={16}
                              text="Verifying account..."
                              className="recipient-verification-loader"
                            />
                          ) : (
                            <p
                              className={`recipient-feedback ${
                                isValidRecipient
                                  ? "text-success"
                                  : "text-error"
                              }`}
                            >
                              {!recipient
                                ? "Account not found"
                                : recipientNumber ===
                                    account.accountNumber
                                  ? "You cannot transfer to yourself"
                                  : recipient.status !== "active"
                                    ? "Recipient account is restricted"
                                    : recipient.name}
                            </p>
                          )}
                        </div>
                      )}
                  </div>
                </div>
              )}

              <div className="form-group">
                <label
                  className="form-label"
                  htmlFor="amount"
                >
                  Amount (₦)
                </label>

                <input
                  className="form-input"
                  id="amount"
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(event) => {
                    setAmount(event.target.value);
                    setMessage("");
                    setMessageType("");
                  }}
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>

              <div className="form-actions">
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={
                    isProcessing ||
                    (operation === "transfer" &&
                      (!recipientBank ||
                        isVerifyingRecipient ||
                        !isValidRecipient))
                  }
                >
                  Continue
                </button>

                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={handleCloseModal}
                  disabled={isProcessing}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {showSummary && !isRestricted && (
            <TransactionSummary
              transactionType={transactionType}
              amount={amount}
              recipient={
                operation === "transfer" && recipient
                  ? {
                      name: recipient.name,
                      accountNumber: recipient.accountNumber,
                      bank: recipientBank,
                    }
                  : null
              }
              isProcessing={isProcessing}
              onConfirm={handleConfirm}
              onCancel={handleCancelSummary}
            />
          )}

          {completedTransaction && (
            <TransactionReceipt
              transaction={completedTransaction}
              onClose={handleCloseModal}
            />
          )}

          {message && (
            <p
              className={`feedback-message feedback-${messageType}`}
              role="alert"
            >
              {message}
            </p>
          )}
        </div>
      </dialog>
    </section>
  );
}

export default BankingOperations;