import { createContext, useContext, useState, useRef } from "react";
import { loadAccounts, saveAccounts } from "../data/storage";
import { calculateTransactionFee } from "../utils/transactionFees";
import { validateTransactionLimit } from "../utils/TransactionLimits";
import { validateBulkPayments } from "../utils/bulkPayments";
import { useNotifications } from "./NotificationsContext";
import { useAudit } from "./AuditContext";

import {
  isValidTransactionPin,
  hashTransactionPin,
  verifyTransactionPin,
} from "../utils/transactionPin";

const AccountsContext = createContext();

// FORMAT NOTIFICATION AMOUNT

function formatNotificationAmount(amount) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(amount);
}

export function AccountsProvider({ children }) {
  const [accounts, setAccounts] = useState(loadAccounts);
  const accountsRef = useRef(accounts);

  const { addNotification } = useNotifications();
  const { logActivity } = useAudit();

  // UPDATE ACCOUNTS

  function updateAccounts(updatedAccounts) {
    saveAccounts(updatedAccounts);
    accountsRef.current = updatedAccounts;
    setAccounts(updatedAccounts);
  }

  // GET ACCOUNT

  function getAccount(accountNumber) {
    return accountsRef.current.find(
      (account) => account.accountNumber === accountNumber,
    );
  }

  // CHECK IF TRANSACTION PIN EXISTS

  function hasTransactionPin(accountNumber) {
    const account = getAccount(accountNumber);

    return Boolean(account?.transactionPinHash);
  }

  // CREATE TRANSACTION PIN

  async function createTransactionPin(accountNumber, pin, confirmPin) {
    const account = getAccount(accountNumber);

    if (!account) {
      return {
        success: false,
        message: "Account not found",
      };
    }

    if (account.status !== "active") {
      return {
        success: false,
        message: `Your account is ${account.status}`,
      };
    }

    if (account.transactionPinHash) {
      return {
        success: false,
        message: "Transaction PIN already exists",
      };
    }

    if (!isValidTransactionPin(pin)) {
      return {
        success: false,
        message: "Transaction PIN must contain exactly 4 digits",
      };
    }

    if (pin !== confirmPin) {
      return {
        success: false,
        message: "Transaction PINs do not match",
      };
    }

    const transactionPinHash = await hashTransactionPin(pin);

    const currentAccount = getAccount(accountNumber);

    if (
      !currentAccount ||
      currentAccount.status !== "active" ||
      currentAccount.transactionPinHash
    ) {
      return {
        success: false,
        message: "Unable to create transaction PIN. Please try again.",
      };
    }

    const updatedAccounts = accountsRef.current.map((item) =>
      item.accountNumber === accountNumber
        ? { ...item, transactionPinHash }
        : item,
    );

    updateAccounts(updatedAccounts);

    addNotification({
      recipientId: accountNumber,
      type: "transaction-pin-created",
      title: "Transaction PIN created",
      message: "Your transaction PIN has been created successfully.",
      reference: accountNumber,
    });

    return {
      success: true,
      message: "Transaction PIN created successfully",
    };
  }

  // VERIFY CUSTOMER TRANSACTION PIN

  async function verifyAccountPin(accountNumber, pin) {
    const account = getAccount(accountNumber);

    if (!account) {
      return {
        success: false,
        message: "Account not found",
      };
    }

    if (account.status !== "active") {
      return {
        success: false,
        message: `Your account is ${account.status}`,
      };
    }

    if (!account.transactionPinHash) {
      return {
        success: false,
        code: "PIN_NOT_SET",
        message: "Create a transaction PIN to continue",
      };
    }

    if (!isValidTransactionPin(pin)) {
      return {
        success: false,
        code: "INVALID_PIN",
        message: "Enter your 4-digit transaction PIN",
      };
    }

    const isCorrect = await verifyTransactionPin(
      pin,
      account.transactionPinHash,
    );

    if (!isCorrect) {
      return {
        success: false,
        code: "INCORRECT_PIN",
        message: "Incorrect transaction PIN",
      };
    }

    const currentAccount = getAccount(accountNumber);

    if (
      !currentAccount ||
      currentAccount.status !== "active" ||
      currentAccount.transactionPinHash !== account.transactionPinHash
    ) {
      return {
        success: false,
        message: "Account information has changed. Please try again.",
      };
    }

    return {
      success: true,
      message: "Transaction PIN verified",
    };
  }

  // CHANGE TRANSACTION PIN

  async function changeTransactionPin(
    accountNumber,
    currentPin,
    newPin,
    confirmPin,
  ) {
    const verification = await verifyAccountPin(accountNumber, currentPin);

    if (!verification.success) {
      return verification;
    }

    if (!isValidTransactionPin(newPin)) {
      return {
        success: false,
        message: "New transaction PIN must contain exactly 4 digits",
      };
    }

    if (newPin !== confirmPin) {
      return {
        success: false,
        message: "Transaction PINs do not match",
      };
    }

    if (currentPin === newPin) {
      return {
        success: false,
        message: "New PIN must differ from your current PIN",
      };
    }

    const account = getAccount(accountNumber);

    const transactionPinHash = await hashTransactionPin(newPin);

    const currentAccount = getAccount(accountNumber);

    if (
      !currentAccount ||
      currentAccount.status !== "active" ||
      currentAccount.transactionPinHash !== account.transactionPinHash
    ) {
      return {
        success: false,
        message: "Unable to change transaction PIN. Please try again.",
      };
    }

    const updatedAccounts = accountsRef.current.map((item) =>
      item.accountNumber === accountNumber
        ? { ...item, transactionPinHash }
        : item,
    );

    updateAccounts(updatedAccounts);

    addNotification({
      recipientId: accountNumber,
      type: "transaction-pin-changed",
      title: "Transaction PIN changed",
      message: "Your transaction PIN has been changed successfully.",
      reference: accountNumber,
    });

    return {
      success: true,
      message: "Transaction PIN changed successfully",
    };
  }

  // UPDATE ACCOUNT PROFILE

  function updateAccountProfile(accountNumber, profile) {
    const account = getAccount(accountNumber);

    if (!account) {
      return {
        success: false,
        message: "Account not found",
      };
    }

    if (account.status === "suspended") {
      return {
        success: false,
        message: "Account is suspended",
      };
    }

    const name = profile.name?.trim() || "";
    const email = profile.email?.trim().toLowerCase() || "";
    const phone = profile.phone?.trim() || "";

    if (name.length < 2) {
      return {
        success: false,
        message: "Enter a valid name",
      };
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return {
        success: false,
        message: "Enter a valid email address",
      };
    }

    if (!/^\+?\d{10,15}$/.test(phone)) {
      return {
        success: false,
        message: "Enter a valid phone number",
      };
    }

    const emailExists = accountsRef.current.some(
      (item) =>
        item.accountNumber !== accountNumber &&
        item.email?.toLowerCase() === email,
    );

    if (emailExists) {
      return {
        success: false,
        message: "Email address is already in use",
      };
    }

    const updatedProfile = {
      name,
      email,
      phone,
    };

    const updatedAccounts = accountsRef.current.map((item) =>
      item.accountNumber === accountNumber
        ? { ...item, ...updatedProfile }
        : item,
    );

    updateAccounts(updatedAccounts);

    addNotification({
      recipientId: accountNumber,
      type: "profile-updated",
      title: "Profile updated",
      message: "Your profile information has been updated successfully.",
      reference: accountNumber,
    });

    return {
      success: true,
      message: "Profile updated successfully",
      profile: updatedProfile,
    };
  }

  // UPDATE ACCOUNT PASSWORD

  function updateAccountPassword(accountNumber, currentPassword, newPassword) {
    const account = getAccount(accountNumber);

    if (!account) {
      return {
        success: false,
        message: "Account not found",
      };
    }

    if (account.status === "suspended") {
      return {
        success: false,
        message: "Account is suspended",
      };
    }

    if (account.password !== currentPassword) {
      return {
        success: false,
        message: "Current password is incorrect",
      };
    }

    if (
      typeof newPassword !== "string" ||
      newPassword.length < 8 ||
      !newPassword.trim()
    ) {
      return {
        success: false,
        message: "Password must contain at least 8 characters",
      };
    }

    if (currentPassword === newPassword) {
      return {
        success: false,
        message: "New password must differ from your current password",
      };
    }

    const updatedAccounts = accountsRef.current.map((item) =>
      item.accountNumber === accountNumber
        ? { ...item, password: newPassword }
        : item,
    );

    updateAccounts(updatedAccounts);

    addNotification({
      recipientId: accountNumber,
      type: "password-changed",
      title: "Password changed",
      message: "Your account password has been changed successfully.",
      reference: accountNumber,
    });

    return {
      success: true,
      message: "Password changed successfully",
    };
  }

  // GET BENEFICIARIES

  function getBeneficiaries(accountNumber) {
    const account = getAccount(accountNumber);

    return account?.beneficiaries ?? [];
  }

  // ADD BENEFICIARY

  function addBeneficiary(accountNumber, recipientNumber) {
    const account = getAccount(accountNumber);
    const recipient = getAccount(recipientNumber);

    if (!account || !recipient) {
      return {
        success: false,
        message: "Account not found",
      };
    }

    if (account.status !== "active") {
      return {
        success: false,
        message: `Your account is ${account.status}`,
      };
    }

    if (accountNumber === recipientNumber) {
      return {
        success: false,
        message: "You cannot add yourself as a beneficiary",
      };
    }

    if (recipient.status !== "active") {
      return {
        success: false,
        message: "Recipient account is restricted",
      };
    }

    const beneficiaries = getBeneficiaries(accountNumber);

    const alreadyExists = beneficiaries.some(
      (beneficiary) =>
        beneficiary.accountNumber === recipientNumber &&
        beneficiary.bank === "Ledgr",
    );

    if (alreadyExists) {
      return {
        success: false,
        message: "Beneficiary already exists",
      };
    }

    const beneficiary = {
      id: crypto.randomUUID(),
      name: recipient.name,
      accountNumber: recipient.accountNumber,
      bank: "Ledgr",
      dateAdded: new Date().toISOString(),
    };

    const updatedAccounts = accountsRef.current.map((item) =>
      item.accountNumber === accountNumber
        ? {
            ...item,
            beneficiaries: [...beneficiaries, beneficiary],
          }
        : item,
    );

    updateAccounts(updatedAccounts);

    return {
      success: true,
      message: `${recipient.name} added to beneficiaries`,
      beneficiary,
    };
  }

  // REMOVE BENEFICIARY

  function removeBeneficiary(accountNumber, beneficiaryId) {
    const account = getAccount(accountNumber);

    if (!account) {
      return {
        success: false,
        message: "Account not found",
      };
    }

    const beneficiaries = getBeneficiaries(accountNumber);

    const beneficiary = beneficiaries.find((item) => item.id === beneficiaryId);

    if (!beneficiary) {
      return {
        success: false,
        message: "Beneficiary not found",
      };
    }

    const updatedAccounts = accountsRef.current.map((item) =>
      item.accountNumber === accountNumber
        ? {
            ...item,
            beneficiaries: beneficiaries.filter(
              (item) => item.id !== beneficiaryId,
            ),
          }
        : item,
    );

    updateAccounts(updatedAccounts);

    return {
      success: true,
      message: `${beneficiary.name} removed from beneficiaries`,
    };
  }

  // APPLY BALANCE UPDATE

  function applyBalanceUpdate(
    accountNumber,
    amount,
    type,
    source,
    admin = null,
    reason = "",
  ) {
    const value = Number(amount);

    if (!accountNumber) {
      return {
        success: false,
        message: "Select an account",
      };
    }

    if (!Number.isFinite(value) || value <= 0) {
      return {
        success: false,
        message: "Enter a valid amount",
      };
    }

    if (type !== "credit" && type !== "debit") {
      return {
        success: false,
        message: "Invalid transaction type",
      };
    }

    const account = getAccount(accountNumber);

    if (!account) {
      return {
        success: false,
        message: "Account not found",
      };
    }

    if (source === "customer" && account.status !== "active") {
      return {
        success: false,
        message: `Your account is ${account.status}`,
      };
    }

    // VALIDATE ADMIN BALANCE ADJUSTMENT REASON

    const cleanReason =
      typeof reason === "string" ? reason.trim() : "";

    if (source === "admin") {
      if (!cleanReason) {
        return {
          success: false,
          message: "A reason is required for this balance adjustment",
        };
      }

      if (cleanReason.length > 500) {
        return {
          success: false,
          message: "Reason cannot exceed 500 characters",
        };
      }
    }

    const transactionType =
      source === "admin"
        ? `admin-${type}`
        : type === "credit"
          ? "deposit"
          : "withdraw";

    // CHECK CUSTOMER TRANSACTION LIMIT

    if (source === "customer") {
      const limitResult = validateTransactionLimit(
        account,
        transactionType,
        value,
      );

      if (!limitResult.success) {
        return limitResult;
      }
    }

    // CALCULATE TRANSACTION FEE

    const fee = calculateTransactionFee(transactionType, value);

    const total = type === "credit" ? value - fee : value + fee;

    if (type === "debit" && total > account.balance) {
      return {
        success: false,
        message: "Insufficient balance",
      };
    }

    // CREATE TRANSACTION

    const transaction = {
      id: crypto.randomUUID(),
      type,
      transactionType,
      amount: value,
      fee,
      total,
      date: new Date().toISOString(),
      source,

      ...(source === "admin" && {
        reason: cleanReason,
        narration: cleanReason,
        performedBy: {
          id: admin?.id,
          name: admin?.name,
          role: admin?.adminRole,
        },
      }),
    };

    const updatedAccounts = accountsRef.current.map((item) => {
      if (item.accountNumber !== accountNumber) {
        return item;
      }

      return {
        ...item,
        balance:
          type === "credit" ? item.balance + total : item.balance - total,
        transactions: [...item.transactions, transaction],
      };
    });

    updateAccounts(updatedAccounts);

    // RECORD SUCCESSFUL ADMIN BALANCE ADJUSTMENT

    if (source === "admin") {
      const updatedAccount = getAccount(accountNumber);

      logActivity({
        admin,
        action: transactionType,
        category: "balance-adjustment",
        outcome: "success",
        description: `Administrator ${
          type === "credit" ? "credited" : "debited"
        } ${account.name}'s account with ${formatNotificationAmount(value)}`,
        target: {
          type: "customer",
          id: accountNumber,
          name: account.name,
          accountNumber,
        },
        details: {
          transactionId: transaction.id,
          transactionType,
          amount: value,
          fee,
          total,
          currency: "NGN",
          reason: cleanReason,
          previousBalance: account.balance,
          newBalance: updatedAccount.balance,
        },
      });
    }

    // GENERATE BALANCE NOTIFICATIONS

    const formattedAmount = formatNotificationAmount(value);

    const notificationTitles = {
      "admin-credit": "Account credited",
      "admin-debit": "Account debited",
      deposit: "Deposit successful",
      withdraw: "Withdrawal successful",
    };

    const notificationMessages = {
      "admin-credit":
        `Your account has been credited with ${formattedAmount} by Ledgr.\n\n` +
        `Reason: ${cleanReason}`,

      "admin-debit":
        `Your account has been debited by ${formattedAmount} by Ledgr.\n\n` +
        `Reason: ${cleanReason}`,

      deposit: `Your deposit of ${formattedAmount} was successful.`,

      withdraw: `Your withdrawal of ${formattedAmount} was successful.`,
    };

    // CUSTOMER NOTIFICATION

    addNotification({
      recipientId: accountNumber,
      type: transactionType,
      title: notificationTitles[transactionType],
      message: notificationMessages[transactionType],
      reference: transaction.id,
    });

    // ADMIN NOTIFICATION

    const adminNotificationMessage =
      `${account.name}'s account was ${
        type === "credit" ? "credited" : "debited"
      } with ${formattedAmount}.`;

    addNotification({
      recipientId: "admin",
      type: transactionType,
      title: notificationTitles[transactionType],
      message:
        source === "admin"
          ? `${adminNotificationMessage}\n\nReason: ${cleanReason}`
          : adminNotificationMessage,
      reference: transaction.id,
    });

    return {
      success: true,
      message: `${transactionType} of ₦${value.toLocaleString()} successful`,
      transaction,
    };
  }

  // ADMIN BALANCE UPDATE

  function updateBalance(
    accountNumber,
    amount,
    type,
    source = "admin",
    admin = null,
    reason = "",
  ) {
    const account = getAccount(accountNumber);

    const value = Number(amount);

    const cleanReason =
      typeof reason === "string" ? reason.trim() : "";

    const action =
      type === "credit" || type === "debit"
        ? `admin-${type}`
        : "admin-balance-adjustment";

    const isValidAdmin =
      admin?.role === "admin" &&
      Boolean(admin.id) &&
      ["maker", "checker"].includes(admin.adminRole);

    const target = {
      type: "customer",
      id: accountNumber || null,
      name: account?.name || "Unknown customer",
      accountNumber: accountNumber || null,
    };

    // RECORD FAILED BALANCE ADJUSTMENT

    function recordFailure(message) {
      logActivity({
        admin: isValidAdmin ? admin : null,
        action,
        category: "balance-adjustment",
        outcome: "failed",
        description: message,
        target,
        details: {
          amount: Number.isFinite(value) ? value : null,
          currency: "NGN",
          reason: isValidAdmin
            ? cleanReason.slice(0, 500) || null
            : null,
          previousBalance: account?.balance ?? null,
          newBalance: getAccount(accountNumber)?.balance ?? null,
        },
      });

      return {
        success: false,
        message,
      };
    }

    if (source !== "admin") {
      return recordFailure("Customer transactions require PIN authorisation");
    }

    // REQUIRE ADMINISTRATOR IDENTITY

    if (!isValidAdmin) {
      return recordFailure(
        "Only authorised administrators can adjust account balances",
      );
    }

    // REQUIRE BALANCE ADJUSTMENT REASON

    if (!cleanReason) {
      return recordFailure(
        "A reason is required for this balance adjustment",
      );
    }

    if (cleanReason.length > 500) {
      return recordFailure(
        "Reason cannot exceed 500 characters",
      );
    }

    const result = applyBalanceUpdate(
      accountNumber,
      amount,
      type,
      "admin",
      admin,
      cleanReason,
    );

    if (!result.success) {
      return recordFailure(result.message);
    }

    return result;
  }

  // DEPOSIT

  async function deposit(accountNumber, amount, pin) {
    const verification = await verifyAccountPin(accountNumber, pin);

    if (!verification.success) {
      return verification;
    }

    return applyBalanceUpdate(accountNumber, amount, "credit", "customer");
  }

  // WITHDRAW

  async function withdraw(accountNumber, amount, pin) {
    const verification = await verifyAccountPin(accountNumber, pin);

    if (!verification.success) {
      return verification;
    }

    return applyBalanceUpdate(accountNumber, amount, "debit", "customer");
  }

  // TRANSFER

  async function transfer(
    senderNumber,
    recipientNumber,
    amount,
    narration = "",
    pin,
  ) {
    // VERIFY TRANSACTION PIN

    const verification = await verifyAccountPin(senderNumber, pin);

    if (!verification.success) {
      return verification;
    }

    const value = Number(amount);

    const cleanNarration =
      typeof narration === "string" ? narration.trim() : "";

    if (!Number.isFinite(value) || value <= 0) {
      return {
        success: false,
        message: "Enter a valid amount",
      };
    }

    // VALIDATE NARRATION

    if (!cleanNarration) {
      return {
        success: false,
        message: "Enter a transaction narration",
      };
    }

    if (cleanNarration.length > 100) {
      return {
        success: false,
        message: "Narration cannot exceed 100 characters",
      };
    }

    if (senderNumber === recipientNumber) {
      return {
        success: false,
        message: "You cannot transfer to your own account",
      };
    }

    const sender = getAccount(senderNumber);
    const recipient = getAccount(recipientNumber);

    if (!sender || !recipient) {
      return {
        success: false,
        message: "Account not found",
      };
    }

    if (sender.status !== "active") {
      return {
        success: false,
        message: `Your account is ${sender.status}`,
      };
    }

    if (recipient.status !== "active") {
      return {
        success: false,
        message: "Recipient account is restricted",
      };
    }

    // CHECK TRANSFER LIMIT

    const limitResult = validateTransactionLimit(sender, "transfer", value);

    if (!limitResult.success) {
      return limitResult;
    }

    // CALCULATE TRANSACTION FEE

    const fee = calculateTransactionFee("internal-transfer", value);

    const total = value + fee;

    if (total > sender.balance) {
      return {
        success: false,
        message: "Insufficient balance",
      };
    }

    // CREATE TRANSACTION RECORDS

    const transactionId = crypto.randomUUID();
    const date = new Date().toISOString();

    const senderTransaction = {
      id: transactionId,
      type: "debit",
      transactionType: "internal-transfer",
      amount: value,
      fee,
      total,
      date,
      source: "transfer",
      narration: cleanNarration,
      recipient: recipient.name,
      recipientNumber,
      recipientBank: "Ledgr",
    };

    const recipientTransaction = {
      id: transactionId,
      type: "credit",
      transactionType: "internal-transfer",
      amount: value,
      fee: 0,
      total: value,
      date,
      source: "transfer",
      narration: cleanNarration,
      sender: sender.name,
      senderNumber,
      senderBank: "Ledgr",
    };

    const updatedAccounts = accountsRef.current.map((account) => {
      if (account.accountNumber === senderNumber) {
        return {
          ...account,
          balance: account.balance - total,
          transactions: [...account.transactions, senderTransaction],
        };
      }

      if (account.accountNumber === recipientNumber) {
        return {
          ...account,
          balance: account.balance + value,
          transactions: [...account.transactions, recipientTransaction],
        };
      }

      return account;
    });

    updateAccounts(updatedAccounts);

    // GENERATE TRANSFER NOTIFICATIONS

    const formattedAmount = formatNotificationAmount(value);

    // SENDER NOTIFICATION

    addNotification({
      recipientId: senderNumber,
      type: "transfer-sent",
      title: "Transfer successful",
      message: `You successfully transferred ${formattedAmount} to ${recipient.name}.`,
      reference: transactionId,
    });

    // RECIPIENT NOTIFICATION

    addNotification({
      recipientId: recipientNumber,
      type: "transfer-received",
      title: "Money received",
      message: `You received ${formattedAmount} from ${sender.name}.`,
      reference: transactionId,
    });

    // ADMIN NOTIFICATION

    addNotification({
      recipientId: "admin",
      type: "internal-transfer",
      title: "Internal transfer completed",
      message: `${sender.name} transferred ${formattedAmount} to ${recipient.name}.`,
      reference: transactionId,
    });

    return {
      success: true,
      message: `₦${value.toLocaleString()} successfully transferred to ${recipient.name}`,
      transaction: senderTransaction,
    };
  }

  // REVIEW BULK PAYMENTS

  function reviewBulkPayments(senderNumber, payments) {
    const sender = getAccount(senderNumber);

    return validateBulkPayments(sender, payments, getAccount);
  }

  // EXECUTE BULK PAYMENTS

  async function bulkTransfer(senderNumber, payments, pin) {
    // VERIFY TRANSACTION PIN

    const verification = await verifyAccountPin(senderNumber, pin);

    if (!verification.success) {
      return verification;
    }

    // VALIDATE ENTIRE PAYMENT BATCH

    const validation = reviewBulkPayments(senderNumber, payments);

    if (!validation.success) {
      return validation;
    }

    const sender = getAccount(senderNumber);

    const {
      payments: validatedPayments,
      totalAmount,
      totalFees,
      totalDebit,
      paymentCount,
    } = validation;

    const batchId = crypto.randomUUID();
    const date = new Date().toISOString();

    const senderTransactions = [];
    const recipientTransactions = new Map();

    // CREATE INDIVIDUAL TRANSACTION RECORDS

    for (const payment of validatedPayments) {
      const transactionId = crypto.randomUUID();

      const senderTransaction = {
        id: transactionId,
        batchId,
        type: "debit",
        transactionType: "internal-transfer",
        amount: payment.amount,
        fee: payment.fee,
        total: payment.total,
        date,
        source: "transfer",
        narration: payment.narration,
        recipient: payment.recipientName,
        recipientNumber: payment.recipientNumber,
        recipientBank: "Ledgr",
        isBulkPayment: true,
      };

      const recipientTransaction = {
        id: transactionId,
        batchId,
        type: "credit",
        transactionType: "internal-transfer",
        amount: payment.amount,
        fee: 0,
        total: payment.amount,
        date,
        source: "transfer",
        narration: payment.narration,
        sender: sender.name,
        senderNumber,
        senderBank: "Ledgr",
        isBulkPayment: true,
      };

      senderTransactions.push(senderTransaction);

      const existingTransactions =
        recipientTransactions.get(payment.recipientNumber) || [];

      recipientTransactions.set(payment.recipientNumber, [
        ...existingTransactions,
        recipientTransaction,
      ]);
    }

    // CREATE BULK PAYMENT RECORD

    const batch = {
      id: batchId,
      date,
      status: "completed",
      paymentCount,
      totalAmount,
      totalFees,
      totalDebit,
      payments: senderTransactions,
    };

    // UPDATE ALL AFFECTED ACCOUNTS

    const updatedAccounts = accountsRef.current.map((account) => {
      if (account.accountNumber === senderNumber) {
        return {
          ...account,
          balance: Math.round((account.balance - totalDebit) * 100) / 100,
          transactions: [...account.transactions, ...senderTransactions],
          bulkPayments: [...(account.bulkPayments || []), batch],
        };
      }

      const transactions = recipientTransactions.get(account.accountNumber);

      if (!transactions) {
        return account;
      }

      const totalCredit = transactions.reduce(
        (total, transaction) => total + transaction.amount,
        0,
      );

      return {
        ...account,
        balance: Math.round((account.balance + totalCredit) * 100) / 100,
        transactions: [...account.transactions, ...transactions],
      };
    });

    // SAVE ENTIRE BATCH TOGETHER

    updateAccounts(updatedAccounts);

    // SENDER NOTIFICATION

    addNotification({
      recipientId: senderNumber,
      type: "transfer-sent",
      title: "Bulk payment successful",
      message: `You successfully paid ${formatNotificationAmount(
        totalAmount,
      )} across ${paymentCount} payments.`,
      reference: batchId,
    });

    // RECIPIENT NOTIFICATIONS

    for (const transaction of senderTransactions) {
      addNotification({
        recipientId: transaction.recipientNumber,
        type: "transfer-received",
        title: "Money received",
        message: `You received ${formatNotificationAmount(
          transaction.amount,
        )} from ${sender.name}.`,
        reference: transaction.id,
      });
    }

    // ADMIN NOTIFICATION

    addNotification({
      recipientId: "admin",
      type: "internal-transfer",
      title: "Bulk payment completed",
      message: `${sender.name} completed ${paymentCount} payments totalling ${formatNotificationAmount(
        totalAmount,
      )}.`,
      reference: batchId,
    });

    return {
      success: true,
      message: "Bulk payment completed successfully",
      batch,
    };
  }

  // GET BULK PAYMENT HISTORY

  function getBulkPayments(accountNumber) {
    const account = getAccount(accountNumber);

    return account?.bulkPayments ?? [];
  }

  // UPDATE ACCOUNT STATUS — MAKER-CHECKER APPROVAL

  function updateAccountStatus(accountNumber, newStatus, approval = {}) {
    const validStatuses = ["active", "frozen", "suspended"];

    if (!validStatuses.includes(newStatus)) {
      return {
        success: false,
        message: "Invalid account status",
      };
    }

    // REQUIRE APPROVAL INFORMATION

    const { approvalId, maker, checker } = approval;

    if (!approvalId || !maker?.id || !checker?.id) {
      return {
        success: false,
        message: "Account status changes require Maker-Checker approval.",
      };
    }

    // PREVENT SELF-APPROVAL

    if (maker.id === checker.id) {
      return {
        success: false,
        message: "Administrators cannot approve their own requests.",
      };
    }

    // VALIDATE CUSTOMER ACCOUNT

    const account = getAccount(accountNumber);

    if (!account) {
      return {
        success: false,
        message: "Account not found",
      };
    }

    if (account.status === newStatus) {
      return {
        success: false,
        message: `Account is already ${newStatus}`,
      };
    }

    if (account.status !== "active" && newStatus !== "active") {
      return {
        success: false,
        message: "Restore the account to active first",
      };
    }

    // VALIDATE RESTRICTION DETAILS

    const reason = String(approval.reason ?? "").trim();

    const resolution = String(approval.resolution ?? "").trim();

    const isRestricted = newStatus === "frozen" || newStatus === "suspended";

    if (isRestricted && (!reason || !resolution)) {
      return {
        success: false,
        message: "Restriction reason and resolution instructions are required.",
      };
    }

    if (reason.length > 500 || resolution.length > 500) {
      return {
        success: false,
        message: "Restriction details cannot exceed 500 characters each.",
      };
    }

    // CREATE RESTRICTION RECORD

    const updatedAt = new Date().toISOString();

    const restriction = isRestricted
      ? {
          status: newStatus,
          reason,
          resolution,
          approvalId,
          maker,
          checker,
          restrictedAt: updatedAt,
        }
      : null;

    // CREATE ACCOUNT STATUS HISTORY

    const statusRecord = {
      id: crypto.randomUUID(),
      approvalId,
      previousStatus: account.status,
      newStatus,
      reason,
      resolution,
      maker,
      checker,
      date: updatedAt,
    };

    // UPDATE ACCOUNT

    const updatedAccounts = accountsRef.current.map((item) =>
      item.accountNumber === accountNumber
        ? {
            ...item,
            status: newStatus,
            restriction,
            statusUpdatedAt: updatedAt,
            statusHistory: [...(item.statusHistory || []), statusRecord],
          }
        : item,
    );

    updateAccounts(updatedAccounts);

    // GENERATE ACCOUNT STATUS NOTIFICATIONS

    const statusNotifications = {
      frozen: {
        title: "Account frozen",

        message:
          `Your account has been frozen. You can log in but cannot perform transactions.\n\n` +
          `Reason: ${reason}\n\n` +
          `How to resolve: ${resolution}`,
      },

      suspended: {
        title: "Account suspended",

        message:
          `Your account has been suspended. You cannot log in or perform transactions.\n\n` +
          `Reason: ${reason}\n\n` +
          `How to resolve: ${resolution}`,
      },

      active: {
        title:
          account.status === "frozen"
            ? "Account unfrozen"
            : "Account reactivated",

        message:
          "Your account has been restored. You can now perform transactions.",
      },
    };

    const notification = statusNotifications[newStatus];

    // CUSTOMER NOTIFICATION

    addNotification({
      recipientId: accountNumber,
      type: `account-${newStatus}`,
      title: notification.title,
      message: notification.message,
      reference: approvalId,
    });

    // ADMIN NOTIFICATION

    addNotification({
      recipientId: "admin",
      type: `account-${newStatus}`,
      title: notification.title,
      message: `${account.name}'s account is now ${newStatus}. Requested by ${maker.name} and approved by ${checker.name}.`,
      reference: approvalId,
    });

    return {
      success: true,
      message: `${account.name}'s account is now ${newStatus}`,
    };
  }

  // Audit customer operations without recording credentials or raw arguments.

  function auditCustomerOperation(operation, action, category) {
    return (...args) => {
      const account = getAccount(args[0]);

      const actor = {
        name: account?.name,
        accountNumber: args[0],
        role: account?.type,
      };

      function record(result) {
        const details = {};

        if (result?.transaction) {
          const { id, amount, fee, total } = result.transaction;

          Object.assign(details, {
            transactionId: id,
            amount,
            fee,
            total,
          });
        }

        if (result?.batch) {
          details.batchId = result.batch.id;
        }

        logActivity({
          actor,
          action,
          category,
          target: {
            type: "customer",
            name: account?.name,
            accountNumber: args[0],
          },
          outcome: result?.success ? "success" : "failed",
          description: result?.success
            ? "Customer operation completed"
            : "Customer operation unsuccessful",
          details,
        });

        return result;
      }

      const result = operation(...args);

      return result && typeof result.then === "function"
        ? result.then(record)
        : record(result);
    };
  }

  return (
    <AccountsContext.Provider
      value={{
        accounts,
        getAccount,
        getBeneficiaries,

        addBeneficiary: auditCustomerOperation(
          addBeneficiary,
          "customer-add-beneficiary",
          "beneficiaries",
        ),

        removeBeneficiary: auditCustomerOperation(
          removeBeneficiary,
          "customer-remove-beneficiary",
          "beneficiaries",
        ),

        updateBalance,
        updateAccountStatus,

        updateAccountProfile: auditCustomerOperation(
          updateAccountProfile,
          "customer-update-account-profile",
          "profile",
        ),

        updateAccountPassword: auditCustomerOperation(
          updateAccountPassword,
          "customer-update-account-password",
          "security",
        ),

        hasTransactionPin,

        createTransactionPin: auditCustomerOperation(
          createTransactionPin,
          "customer-create-transaction-pin",
          "security",
        ),

        verifyAccountPin,

        changeTransactionPin: auditCustomerOperation(
          changeTransactionPin,
          "customer-change-transaction-pin",
          "security",
        ),

        deposit: auditCustomerOperation(
          deposit,
          "customer-deposit",
          "transactions",
        ),

        withdraw: auditCustomerOperation(
          withdraw,
          "customer-withdraw",
          "transactions",
        ),

        transfer: auditCustomerOperation(
          transfer,
          "customer-transfer",
          "transactions",
        ),

        reviewBulkPayments,

        bulkTransfer: auditCustomerOperation(
          bulkTransfer,
          "customer-bulk-transfer",
          "bulk-payments",
        ),

        getBulkPayments,
      }}
    >
      {children}
    </AccountsContext.Provider>
  );
}

export function useAccounts() {
  return useContext(AccountsContext);
}