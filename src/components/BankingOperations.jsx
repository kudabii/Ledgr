import { useState } from "react";
import { useAccounts } from "../context/AccountsContext";
import { validateTransactionLimit } from "../utils/TransactionLimits";
import { calculateTransactionFee } from "../utils/transactionFees";
import TransactionSummary from "./TransactionSummary";
import TransactionReceipt from "./TransactionReceipt";

function BankingOperations({ account }) {
  const { deposit, withdraw, transfer, getAccount } = useAccounts();

  const [operation, setOperation] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [recipientNumber, setRecipientNumber] = useState("");
  const [recipientBank, setRecipientBank] = useState("");
  const [showSummary, setShowSummary] = useState(false);
  const [messageType, setMessageType] = useState("");
  const [completedTransaction, setCompletedTransaction] = useState(null);

  const isRestricted = account.status !== "active";

  const recipient = getAccount(recipientNumber);

  const isValidRecipient =
    recipient &&
    recipient.accountNumber !== account.accountNumber &&
    recipient.status === "active";

  const transactionType =
    operation === "transfer" ? "internal-transfer" : operation;

  // SELECT OPERATION

  function selectOperation(type) {
    setOperation(type);
    setAmount("");
    setMessage("");
    setMessageType("");
    setRecipientNumber("");
    setRecipientBank("");
    setShowSummary(false);
    setCompletedTransaction(null);
  }

  // DISPLAY ERROR

  function showError(message) {
    setMessage(message);
    setMessageType("error");
  }

  // REVIEW TRANSACTION

  function handleSubmit(event) {
    event.preventDefault();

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
      if (!recipientBank) {
        return showError("Select recipient bank");
      }

      if (!isValidRecipient) {
        return showError("Invalid recipient account");
      }
    }

    // VALIDATE TRANSACTION LIMIT

    const limitResult = validateTransactionLimit(
      account,
      operation,
      value
    );

    if (!limitResult.success) {
      return showError(limitResult.message);
    }

    // VALIDATE AVAILABLE BALANCE

    const fee = calculateTransactionFee(transactionType, value);
    const total = value + fee;

    if (operation !== "deposit" && total > account.balance) {
      return showError("Insufficient balance");
    }

    setShowSummary(true);
  }

  // EXECUTE TRANSACTION

  function handleConfirm() {
    let result;

    if (operation === "deposit") {
      result = deposit(account.accountNumber, amount);
    } else if (operation === "withdraw") {
      result = withdraw(account.accountNumber, amount);
    } else if (operation === "transfer") {
      result = transfer(
        account.accountNumber,
        recipientNumber,
        amount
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
  }

  // CLOSE RECEIPT

  function handleCloseReceipt() {
    setCompletedTransaction(null);
  }

  return (
    <section className="banking-operations">
      <h2 className="section-title">Banking Operations</h2>

      {!completedTransaction && (
        <div className="banking-actions">
          <button
            className={`btn banking-action ${
              operation === "deposit" ? "active" : ""
            }`}
            disabled={isRestricted}
            onClick={() => selectOperation("deposit")}
          >
            Deposit
          </button>

          <button
            className={`btn banking-action ${
              operation === "withdraw" ? "active" : ""
            }`}
            disabled={isRestricted}
            onClick={() => selectOperation("withdraw")}
          >
            Withdraw
          </button>

          <button
            className={`btn banking-action ${
              operation === "transfer" ? "active" : ""
            }`}
            disabled={isRestricted}
            onClick={() => selectOperation("transfer")}
          >
            Transfer
          </button>
        </div>
      )}

      {operation && !isRestricted && !showSummary && (
        <form
          className="banking-form"
          onSubmit={handleSubmit}
        >
          <h3 className="form-title">
            {operation === "deposit"
              ? "Deposit Money"
              : operation === "withdraw"
                ? "Withdraw Money"
                : "Transfer Money"}
          </h3>

          {operation === "transfer" && (
            <div className="transfer-fields">
              <div className="form-group">
                <label
                  className="form-label"
                  htmlFor="recipientBank"
                >
                  Recipient Bank
                </label>

                <select
                  className="form-select"
                  id="recipientBank"
                  value={recipientBank}
                  onChange={(event) =>
                    setRecipientBank(event.target.value)
                  }
                  required
                >
                  <option value="" disabled>
                    Select recipient bank
                  </option>

                  <option value="Ledgr">Ledgr</option>
                </select>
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
                  onChange={(event) =>
                    setRecipientNumber(event.target.value)
                  }
                  inputMode="numeric"
                  maxLength={10}
                  required
                />

                {recipientNumber.length === 10 && (
                  <p
                    className={`recipient-feedback ${
                      isValidRecipient
                        ? "text-success"
                        : "text-error"
                    }`}
                  >
                    {!recipient
                      ? "Account not found"
                      : recipientNumber === account.accountNumber
                        ? "You cannot transfer to yourself"
                        : recipient.status !== "active"
                          ? "Recipient account is restricted"
                          : recipient.name}
                  </p>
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
                operation === "transfer" &&
                (!recipientBank || !isValidRecipient)
              }
            >
              Continue
            </button>

            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => selectOperation("")}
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
            recipient
              ? {
                  name: recipient.name,
                  accountNumber: recipient.accountNumber,
                  bank: recipientBank,
                }
              : null
          }
          onConfirm={handleConfirm}
          onCancel={() => setShowSummary(false)}
        />
      )}

      {completedTransaction && (
        <TransactionReceipt
          transaction={completedTransaction}
          onClose={handleCloseReceipt}
        />
      )}

      {message && (
        <p
          className={`feedback-message feedback-${messageType}`}
          role="status"
        >
          {message}
        </p>
      )}
    </section>
  );
}

export default BankingOperations;