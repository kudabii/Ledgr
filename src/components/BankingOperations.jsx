import { useState, useRef, useEffect } from "react";
import {
  Plus,
  ArrowDownToLine,
  ArrowUpRight,
} from "lucide-react";

import { useAccounts } from "../context/AccountsContext";
import { validateTransactionLimit } from "../utils/TransactionLimits";
import { calculateTransactionFee } from "../utils/transactionFees";
import { delay } from "../utils/delay";

import useDebounce from "../hooks/useDebounce";

import TransactionSummary from "./TransactionSummary";
import TransactionReceipt from "./TransactionReceipt";
import TransactionPin from "./TransactionPin";
import Dropdown from "./Dropdown";
import Loader from "./Loader";

const BANK_OPTIONS = [
  { value: "Ledgr", label: "Ledgr" },
];

const MAX_NARRATION_LENGTH = 100;

function BankingOperations({
  account,
  selectedBeneficiary,
  onBeneficiaryHandled,
  showActions = true,
}) {
  const {
    deposit,
    withdraw,
    transfer,
    getAccount,
    hasTransactionPin,
    createTransactionPin,
  } = useAccounts();

  const [operation, setOperation] = useState("");
  const [amount, setAmount] = useState("");
  const [narration, setNarration] = useState("");
  const [message, setMessage] = useState("");
  const [recipientNumber, setRecipientNumber] = useState("");
  const [recipientBank, setRecipientBank] = useState("");
  const [showSummary, setShowSummary] = useState(false);
  const [pinMode, setPinMode] = useState("");
  const [messageType, setMessageType] = useState("");
  const [completedTransaction, setCompletedTransaction] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const dialogRef = useRef(null);
  const transactionLock = useRef(false);

  const isRestricted = account.status !== "active";

  const isValidNarration =
    narration.trim().length > 0 &&
    narration.trim().length <= MAX_NARRATION_LENGTH;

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
      setNarration("");
      setMessage("");
      setMessageType("");
      setRecipientNumber(selectedBeneficiary.accountNumber);
      setRecipientBank(selectedBeneficiary.bank);
      setShowSummary(false);
      setPinMode("");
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

  // CLEAR FEEDBACK

  function clearMessage() {
    setMessage("");
    setMessageType("");
  }

  // SELECT OPERATION

  function selectOperation(type) {
    if (transactionLock.current) return;

    setOperation(type);
    setAmount("");
    setNarration("");
    clearMessage();
    setRecipientNumber("");
    setRecipientBank("");
    setShowSummary(false);
    setPinMode("");
    setCompletedTransaction(null);
  }

  // CLOSE MODAL

  function handleCloseModal() {
    if (transactionLock.current) return;

    selectOperation("");
  }

  // HANDLE BACKDROP CLICK

  function handleBackdropClick(event) {
    if (
      event.target === event.currentTarget &&
      completedTransaction &&
      !transactionLock.current
    ) {
      handleCloseModal();
    }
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

    clearMessage();

    const value = Number(amount);

    if (isRestricted) {
      return showError(`Your account is ${account.status}`);
    }

    if (!Number.isFinite(value) || value <= 0) {
      return showError("Enter a valid amount");
    }

    // VALIDATE TRANSFER DETAILS

    if (operation === "transfer") {
      if (recipientBank !== "Ledgr") {
        return showError("Select recipient bank");
      }

      if (isVerifyingRecipient) {
        return showError(
          "Please wait while we verify the recipient.",
        );
      }

      if (!isValidRecipient) {
        return showError("Invalid recipient account");
      }

      if (!narration.trim()) {
        return showError(
          "Please enter a narration for this transfer.",
        );
      }

      if (narration.trim().length > MAX_NARRATION_LENGTH) {
        return showError(
          "Narration cannot exceed 100 characters.",
        );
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

  // OPEN TRANSACTION PIN SCREEN

  function handleConfirm() {
    if (transactionLock.current || !showSummary) return;

    clearMessage();

    if (isRestricted) {
      return showError(`Your account is ${account.status}`);
    }

    if (operation === "transfer" && !isValidNarration) {
      setShowSummary(false);

      return showError(
        "Please enter a valid transaction narration.",
      );
    }

    const pinExists = hasTransactionPin(
      account.accountNumber,
    );

    setPinMode(pinExists ? "verify" : "create");
  }

  // CREATE TRANSACTION PIN

  async function handleCreatePin(pin, confirmPin) {
    if (transactionLock.current || pinMode !== "create") {
      return;
    }

    transactionLock.current = true;
    setIsProcessing(true);
    clearMessage();

    try {
      await delay(800);

      const result = await createTransactionPin(
        account.accountNumber,
        pin,
        confirmPin,
      );

      if (!result.success) {
        return showError(result.message);
      }

      // REQUIRE PIN AUTHORISATION AFTER CREATION

      setPinMode("verify");
    } catch {
      showError(
        "Unable to create transaction PIN. Please try again.",
      );
    } finally {
      transactionLock.current = false;
      setIsProcessing(false);
    }
  }

  // AUTHORISE AND EXECUTE TRANSACTION

  async function handleAuthoriseTransaction(pin) {
    if (
      transactionLock.current ||
      pinMode !== "verify" ||
      !showSummary
    ) {
      return;
    }

    if (isRestricted) {
      return showError(`Your account is ${account.status}`);
    }

    if (operation === "transfer" && !isValidNarration) {
      setPinMode("");
      setShowSummary(false);

      return showError(
        "Please enter a valid transaction narration.",
      );
    }

    transactionLock.current = true;
    setIsProcessing(true);
    clearMessage();

    try {
      const processingDelay =
        operation === "transfer" ? 1000 : 800;

      await delay(processingDelay);

      let result;

      if (operation === "deposit") {
        result = await deposit(
          account.accountNumber,
          amount,
          pin,
        );
      } else if (operation === "withdraw") {
        result = await withdraw(
          account.accountNumber,
          amount,
          pin,
        );
      } else if (operation === "transfer") {
        result = await transfer(
          account.accountNumber,
          recipientNumber,
          amount,
          narration.trim(),
          pin,
        );
      } else {
        return;
      }

      // HANDLE FAILED AUTHORISATION OR TRANSACTION

      if (!result.success) {
        if (result.code === "PIN_NOT_SET") {
          setPinMode("create");
        } else if (
          result.code !== "INVALID_PIN" &&
          result.code !== "INCORRECT_PIN"
        ) {
          setPinMode("");
          setShowSummary(false);
        }

        return showError(result.message);
      }

      // STORE COMPLETED TRANSACTION

      setCompletedTransaction(result.transaction);

      setPinMode("");
      setShowSummary(false);
      clearMessage();
      setAmount("");
      setNarration("");
      setRecipientNumber("");
      setRecipientBank("");
      setOperation("");
    } catch {
      showError(
        "Unable to complete transaction. Please try again.",
      );
    } finally {
      transactionLock.current = false;
      setIsProcessing(false);
    }
  }

  // RETURN TO TRANSACTION SUMMARY

  function handleCancelPin() {
    if (transactionLock.current) return;

    setPinMode("");
    clearMessage();
  }

  // CANCEL TRANSACTION SUMMARY

  function handleCancelSummary() {
    if (transactionLock.current) return;

    setShowSummary(false);
    setPinMode("");
    clearMessage();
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
        onClick={handleBackdropClick}
        onCancel={(event) => {
          event.preventDefault();
          handleCloseModal();
        }}
      >
        <div className="banking-modal-content">
          {/* RESTRICTED ACCOUNT */}

          {operation && isRestricted && (
            <div className="banking-restriction">
              <p
                className="feedback-message feedback-error"
                role="alert"
              >
                Your account is {account.status}. Banking
                operations are currently unavailable.
              </p>

              <button
                className="btn btn-secondary"
                type="button"
                onClick={handleCloseModal}
                disabled={isProcessing}
              >
                Cancel
              </button>
            </div>
          )}

          {/* TRANSACTION FORM */}

          {operation &&
            !isRestricted &&
            !showSummary &&
            !pinMode && (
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
                          clearMessage();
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

                          clearMessage();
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
                                text="Verifying recipient..."
                              />
                            ) : !recipient ? (
                              <p className="recipient-feedback text-error">
                                Account not found
                              </p>
                            ) : recipient.accountNumber ===
                              account.accountNumber ? (
                              <p className="recipient-feedback text-error">
                                You cannot transfer to your
                                own account
                              </p>
                            ) : recipient.status !== "active" ? (
                              <p className="recipient-feedback text-error">
                                Recipient account is restricted
                              </p>
                            ) : (
                              <p className="recipient-feedback text-success">
                                {recipient.name}
                              </p>
                            )}
                          </div>
                        )}
                    </div>
                  </div>
                )}

                {/* TRANSACTION AMOUNT */}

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
                    min="0.01"
                    step="0.01"
                    value={amount}
                    required
                    onChange={(event) => {
                      setAmount(event.target.value);
                      clearMessage();
                    }}
                  />
                </div>

                {/* TRANSACTION NARRATION */}

                {operation === "transfer" && (
                  <div className="form-group narration-group">
                    <label
                      className="form-label"
                      htmlFor="transactionNarration"
                    >
                      Narration
                    </label>

                    <input
                      className="form-input narration-input"
                      id="transactionNarration"
                      type="text"
                      placeholder="What is this transfer for?"
                      value={narration}
                      maxLength={MAX_NARRATION_LENGTH}
                      autoComplete="off"
                      aria-describedby="narration-counter"
                      onChange={(event) => {
                        setNarration(event.target.value);
                        clearMessage();
                      }}
                    />

                    <div className="narration-meta">
                      <span className="narration-hint">
                        Required
                      </span>

                      <span
                        className="narration-counter"
                        id="narration-counter"
                      >
                        {narration.length}/
                        {MAX_NARRATION_LENGTH}
                      </span>
                    </div>
                  </div>
                )}

                {/* FORM ACTIONS */}

                <div className="form-actions">
                  <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={isProcessing}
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

          {/* TRANSACTION SUMMARY */}

          {showSummary && !pinMode && !isRestricted && (
            <TransactionSummary
              transactionType={transactionType}
              amount={amount}
              narration={narration.trim()}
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

          {/* TRANSACTION PIN */}

          {pinMode && !isRestricted && (
            <TransactionPin
              key={pinMode}
              mode={pinMode}
              isProcessing={isProcessing}
              onSubmit={
                pinMode === "create"
                  ? handleCreatePin
                  : handleAuthoriseTransaction
              }
              onCancel={handleCancelPin}
            />
          )}

          {/* TRANSACTION RECEIPT */}

          {completedTransaction && (
            <TransactionReceipt
              transaction={completedTransaction}
              onClose={handleCloseModal}
            />
          )}

          {/* TRANSACTION FEEDBACK */}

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