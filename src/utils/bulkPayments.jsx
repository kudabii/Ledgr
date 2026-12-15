import { validateTransactionLimit } from "./TransactionLimits";
import { calculateTransactionFee } from "./transactionFees";

export function validateBulkPayments(sender, payments, getAccount) {
  if (!sender || sender.type !== "business") {
    return {
      success: false,
      message: "Bulk payments are only available to business accounts",
    };
  }

  if (sender.status !== "active") {
    return {
      success: false,
      message: `Your account is ${sender.status}`,
    };
  }

  if (!Array.isArray(payments) || payments.length < 2) {
    return {
      success: false,
      message: "Add at least two payments",
    };
  }

  const validatedPayments = [];
  const pendingTransactions = [...sender.transactions];

  let totalAmount = 0;
  let totalFees = 0;

  for (const [index, payment] of payments.entries()) {
    const recipientNumber = payment.recipientNumber;
    const recipient = getAccount(recipientNumber);
    const amount = Number(payment.amount);
    const narration = payment.narration?.trim() || "";

    const label = `Payment ${index + 1}`;

    if (!recipient) {
      return {
        success: false,
        message: `${label}: Recipient account not found`,
      };
    }

    if (recipientNumber === sender.accountNumber) {
      return {
        success: false,
        message: `${label}: You cannot pay your own account`,
      };
    }

    if (recipient.status !== "active") {
      return {
        success: false,
        message: `${label}: Recipient account is restricted`,
      };
    }

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001
    ) {
      return {
        success: false,
        message: `${label}: Enter a valid amount`,
      };
    }

    if (!narration || narration.length > 100) {
      return {
        success: false,
        message: `${label}: Enter a valid narration`,
      };
    }

    // CHECK SINGLE AND CUMULATIVE DAILY LIMITS

    const limitResult = validateTransactionLimit(
      {
        ...sender,
        transactions: pendingTransactions,
      },
      "transfer",
      amount,
    );

    if (!limitResult.success) {
      return {
        success: false,
        message: `${label}: ${limitResult.message}`,
      };
    }

    // CALCULATE PAYMENT FEE

    const fee = calculateTransactionFee(
      "internal-transfer",
      amount,
    );

    const total = Math.round((amount + fee) * 100) / 100;

    totalAmount = Math.round((totalAmount + amount) * 100) / 100;
    totalFees = Math.round((totalFees + fee) * 100) / 100;

    validatedPayments.push({
      recipientNumber,
      recipientName: recipient.name,
      recipientBank: "Ledgr",
      amount,
      fee,
      total,
      narration,
    });

    // INCLUDE PENDING PAYMENT IN DAILY LIMIT CHECK

    pendingTransactions.push({
      type: "debit",
      transactionType: "internal-transfer",
      amount,
      date: new Date().toISOString(),
    });
  }

  const totalDebit = Math.round(
    (totalAmount + totalFees) * 100,
  ) / 100;

  if (totalDebit > sender.balance) {
    return {
      success: false,
      message: "Insufficient balance for this payment batch",
    };
  }

  return {
    success: true,
    payments: validatedPayments,
    totalAmount,
    totalFees,
    totalDebit,
    paymentCount: validatedPayments.length,
  };
}