import { useState, useRef } from "react";
import { Plus, Trash2, ArrowLeft, CheckCircle2 } from "lucide-react";

import { useAccounts } from "../context/AccountsContext";
import { calculateTransactionFee } from "../utils/transactionFees";
import { formatCurrency } from "../utils/transactionUtils";
import TransactionPin from "./TransactionPin";
import CurrencyInput from "./CurrencyInput";
import { delay } from "../utils/delay";

import "./CreateBulkPayment.css";

// DISPLAY CURRENCY AMOUNT

function BulkCurrencyAmount({ amount }) {
  const formattedAmount = formatCurrency(Math.abs(amount))
    .replace("₦", "")
    .trim();

  return (
    <span className="bulk-currency-amount">
      <span className="bulk-currency-symbol">
        {amount < 0 ? "-₦" : "₦"}
      </span>
      <span className="bulk-currency-value">
        {formattedAmount}
      </span>
    </span>
  );
}

function createPayment() {
  return {
    id: crypto.randomUUID(),
    recipientNumber: "",
    amount: "",
    narration: "",
  };
}

function CreateBulkPayment({ account, onCancel, onSuccess }) {
  const {
    getAccount,
    reviewBulkPayments,
    bulkTransfer,
    hasTransactionPin,
    createTransactionPin,
  } = useAccounts();

  const [payments, setPayments] = useState(() => [
    createPayment(),
    createPayment(),
  ]);

  const [review, setReview] = useState(null);
  const [pinMode, setPinMode] = useState("");
  const [message, setMessage] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const transactionLock = useRef(false);

  const isRestricted = account.status !== "active";

  // ADD PAYMENT

  function addPayment() {
    setPayments((previous) => [
      ...previous,
      createPayment(),
    ]);

    setMessage("");
  }

  // REMOVE PAYMENT

  function removePayment(id) {
    setPayments((previous) =>
      previous.length > 2
        ? previous.filter((payment) => payment.id !== id)
        : previous,
    );

    setMessage("");
  }

  // UPDATE PAYMENT

  function updatePayment(id, field, value) {
    setPayments((previous) =>
      previous.map((payment) =>
        payment.id === id
          ? { ...payment, [field]: value }
          : payment,
      ),
    );

    setMessage("");
  }

  // GET RECIPIENT

  function getRecipient(payment) {
    if (payment.recipientNumber.length !== 10) {
      return null;
    }

    return getAccount(payment.recipientNumber);
  }

  // CALCULATE ESTIMATED TOTALS

  const totalAmount = payments.reduce((total, payment) => {
    const amount = Number(payment.amount);

    return total + (
      Number.isFinite(amount) && amount > 0 ? amount : 0
    );
  }, 0);

  const totalFees = payments.reduce(
    (total, payment) =>
      total +
      calculateTransactionFee(
        "internal-transfer",
        payment.amount,
      ),
    0,
  );

  const totalDebit = totalAmount + totalFees;

  // REVIEW PAYMENT BATCH

  function handleReview(event) {
    event.preventDefault();

    if (transactionLock.current) return;

    setMessage("");

    const result = reviewBulkPayments(
      account.accountNumber,
      payments,
    );

    if (!result.success) {
      setMessage(result.message);
      return;
    }

    setReview(result);
  }

  // CONFIRM PAYMENT BATCH

  function handleConfirm() {
    if (transactionLock.current || isRestricted) return;

    setMessage("");

    setPinMode(
      hasTransactionPin(account.accountNumber)
        ? "verify"
        : "create",
    );
  }

  // CREATE TRANSACTION PIN

  async function handleCreatePin(pin, confirmPin) {
    if (transactionLock.current) return;

    transactionLock.current = true;
    setIsProcessing(true);
    setMessage("");

    try {
      await delay(800);

      const result = await createTransactionPin(
        account.accountNumber,
        pin,
        confirmPin,
      );

      if (!result.success) {
        setMessage(result.message);
        return;
      }

      setPinMode("verify");
    } catch {
      setMessage(
        "Unable to create transaction PIN. Please try again.",
      );
    } finally {
      transactionLock.current = false;
      setIsProcessing(false);
    }
  }

  // AUTHORISE BULK PAYMENT

  async function handleAuthorise(pin) {
    if (transactionLock.current || !review) return;

    transactionLock.current = true;
    setIsProcessing(true);
    setMessage("");

    try {
      await delay(1000);

      const result = await bulkTransfer(
        account.accountNumber,
        review.payments,
        pin,
      );

      if (!result.success) {
        if (result.code === "PIN_NOT_SET") {
          setPinMode("create");
        } else if (
          result.code !== "INVALID_PIN" &&
          result.code !== "INCORRECT_PIN"
        ) {
          setPinMode("");
          setReview(null);
        }

        setMessage(result.message);
        return;
      }

      onSuccess(result.batch);
    } catch {
      setMessage(
        "Unable to complete bulk payment. Check your payment history before retrying.",
      );
    } finally {
      transactionLock.current = false;
      setIsProcessing(false);
    }
  }

  // RETURN TO REVIEW

  function handleCancelPin() {
    if (transactionLock.current) return;

    setPinMode("");
    setMessage("");
  }

  // RETURN TO PAYMENT FORM

  function handleEditPayments() {
    if (transactionLock.current) return;

    setReview(null);
    setPinMode("");
    setMessage("");
  }

  return (
    <section
      className="bulk-create-section"
      aria-busy={isProcessing}
    >
      <div className="bulk-create-header">
        <button
          className="bulk-back-button"
          type="button"
          disabled={isProcessing}
          onClick={() => {
            if (transactionLock.current) return;

            if (pinMode) {
              handleCancelPin();
            } else if (review) {
              handleEditPayments();
            } else {
              onCancel();
            }
          }}
        >
          <ArrowLeft size={18} aria-hidden="true" />
          Back
        </button>

        <h2 className="bulk-create-title">
          {pinMode
            ? "Authorise Payment"
            : review
              ? "Review Payment Batch"
              : "Create Payment Batch"}
        </h2>

        <p className="bulk-create-description">
          {pinMode
            ? "Authorise all payments using your transaction PIN."
            : review
              ? "Confirm the payment details before continuing."
              : "Add recipients and enter their payment details."}
        </p>
      </div>

      {/* PAYMENT FORM */}

      {!review && !pinMode && (
        <form
          className="bulk-create-form"
          onSubmit={handleReview}
        >
          <div className="bulk-recipient-list">
            {payments.map((payment, index) => {
              const recipient = getRecipient(payment);

              const isSelf =
                recipient?.accountNumber === account.accountNumber;

              const isValidRecipient =
                recipient &&
                !isSelf &&
                recipient.status === "active";

              return (
                <article
                  className="bulk-recipient-card"
                  key={payment.id}
                >
                  <div className="bulk-recipient-header">
                    <h3 className="bulk-recipient-title">
                      Recipient {index + 1}
                    </h3>

                    <button
                      className="bulk-remove-button"
                      type="button"
                      disabled={payments.length <= 2}
                      onClick={() => removePayment(payment.id)}
                      aria-label={`Remove recipient ${index + 1}`}
                    >
                      <Trash2 size={18} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="bulk-recipient-fields">
                    <div className="form-group">
                      <label
                        className="form-label"
                        htmlFor={`recipient-${payment.id}`}
                      >
                        Account Number
                      </label>

                      <input
                        className="form-input bulk-recipient-input"
                        id={`recipient-${payment.id}`}
                        type="text"
                        inputMode="numeric"
                        placeholder="Enter account number"
                        maxLength={10}
                        pattern="[0-9]{10}"
                        value={payment.recipientNumber}
                        required
                        onChange={(event) =>
                          updatePayment(
                            payment.id,
                            "recipientNumber",
                            event.target.value
                              .replace(/\D/g, "")
                              .slice(0, 10),
                          )
                        }
                      />

                      {payment.recipientNumber.length === 10 && (
                        <div
                          className="bulk-recipient-verification"
                          aria-live="polite"
                        >
                          {isValidRecipient ? (
                            <span className="bulk-recipient-verified text-success">
                              <CheckCircle2
                                size={15}
                                aria-hidden="true"
                              />

                              {recipient.name}
                            </span>
                          ) : (
                            <span className="text-error">
                              {!recipient
                                ? "Account not found"
                                : isSelf
                                  ? "You cannot pay your own account"
                                  : "Recipient account is restricted"}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="form-group">
                      <label
                        className="form-label"
                        htmlFor={`amount-${payment.id}`}
                      >
                        Amount (₦)
                      </label>

                      <CurrencyInput
                        className="bulk-amount-input"
                        id={`amount-${payment.id}`}
                        placeholder="Enter amount"
                        value={payment.amount}
                        required
                        onChange={(value) =>
                          updatePayment(
                            payment.id,
                            "amount",
                            value,
                          )
                        }
                      />
                    </div>

                    <div className="form-group bulk-narration-group">
                      <label
                        className="form-label"
                        htmlFor={`narration-${payment.id}`}
                      >
                        Narration
                      </label>

                      <input
                        className="form-input bulk-narration-input"
                        id={`narration-${payment.id}`}
                        type="text"
                        placeholder="What is this payment for?"
                        maxLength={100}
                        value={payment.narration}
                        required
                        onChange={(event) =>
                          updatePayment(
                            payment.id,
                            "narration",
                            event.target.value,
                          )
                        }
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <button
            className="bulk-add-recipient-button"
            type="button"
            onClick={addPayment}
          >
            <Plus size={18} aria-hidden="true" />
            Add Recipient
          </button>

          {/* ESTIMATED PAYMENT TOTALS */}

          <div className="bulk-payment-totals">
            <div className="bulk-total-row">
              <span>Recipients</span>
              <strong>{payments.length}</strong>
            </div>

            <div className="bulk-total-row">
              <span>Total Amount</span>
              <strong>
                <BulkCurrencyAmount amount={totalAmount} />
              </strong>
            </div>

            <div className="bulk-total-row">
              <span>Transaction Fees</span>
              <strong>
                <BulkCurrencyAmount amount={totalFees} />
              </strong>
            </div>

            <div className="bulk-total-row bulk-total-final">
              <span>Total Deduction</span>
              <strong>
                <BulkCurrencyAmount amount={totalDebit} />
              </strong>
            </div>
          </div>

          <div className="bulk-form-actions">
            <button
              className="btn btn-secondary"
              type="button"
              onClick={onCancel}
            >
              Cancel
            </button>

            <button
              className="btn btn-primary"
              type="submit"
              disabled={isRestricted}
            >
              Review Payments
            </button>
          </div>
        </form>
      )}

      {/* PAYMENT REVIEW */}

      {review && !pinMode && (
        <div className="bulk-review-content">
          <div className="bulk-review-list">
            {review.payments.map((payment, index) => (
              <article
                className="bulk-review-payment"
                key={index}
              >
                <div className="bulk-review-recipient">
                  <strong className="bulk-review-name">
                    {payment.recipientName}
                  </strong>

                  <span className="bulk-review-account">
                    {payment.recipientNumber} · Ledgr
                  </span>

                  <span className="bulk-review-narration">
                    {payment.narration}
                  </span>
                </div>

                <div className="bulk-review-amount">
                  <strong>
                    <BulkCurrencyAmount
                      amount={payment.amount}
                    />
                  </strong>

                  <span className="bulk-review-fee">
                    Fee:{" "}
                    <BulkCurrencyAmount
                      amount={payment.fee}
                    />
                  </span>
                </div>
              </article>
            ))}
          </div>

          <div className="bulk-payment-totals">
            <div className="bulk-total-row">
              <span>Total Payments</span>
              <strong>{review.paymentCount}</strong>
            </div>

            <div className="bulk-total-row">
              <span>Total Amount</span>
              <strong>
                <BulkCurrencyAmount
                  amount={review.totalAmount}
                />
              </strong>
            </div>

            <div className="bulk-total-row">
              <span>Transaction Fees</span>
              <strong>
                <BulkCurrencyAmount
                  amount={review.totalFees}
                />
              </strong>
            </div>

            <div className="bulk-total-row bulk-total-final">
              <span>Total Deduction</span>
              <strong>
                <BulkCurrencyAmount
                  amount={review.totalDebit}
                />
              </strong>
            </div>
          </div>

          <div className="bulk-form-actions">
            <button
              className="btn btn-secondary"
              type="button"
              onClick={handleEditPayments}
            >
              Edit Payments
            </button>

            <button
              className="btn btn-primary"
              type="button"
              disabled={isRestricted}
              onClick={handleConfirm}
            >
              Confirm Payments
            </button>
          </div>
        </div>
      )}

      {/* TRANSACTION PIN */}

      {pinMode && (
        <div className="bulk-pin-section">
          <TransactionPin
            key={pinMode}
            mode={pinMode}
            isProcessing={isProcessing}
            onSubmit={
              pinMode === "create"
                ? handleCreatePin
                : handleAuthorise
            }
            onCancel={handleCancelPin}
          />
        </div>
      )}

      {/* PAYMENT FEEDBACK */}

      {message && (
        <p
          className="feedback-message feedback-error bulk-payment-feedback"
          role="alert"
        >
          {message}
        </p>
      )}
    </section>
  );
}

export default CreateBulkPayment;