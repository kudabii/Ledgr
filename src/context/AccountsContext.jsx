import { createContext, useContext, useState } from "react";
import { loadAccounts, saveAccounts } from "../data/storage";
import { calculateTransactionFee } from "../utils/transactionFees";
import { validateTransactionLimit } from "../utils/TransactionLimits";
import { useNotifications } from "./NotificationsContext";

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
  const { addNotification } = useNotifications();

  // UPDATE ACCOUNTS

  function updateAccounts(updatedAccounts) {
    setAccounts(updatedAccounts);
    saveAccounts(updatedAccounts);
  }

  // GET ACCOUNT

  function getAccount(accountNumber) {
    return accounts.find((account) => account.accountNumber === accountNumber);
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

    const emailExists = accounts.some(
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

    const updatedAccounts = accounts.map((item) =>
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

    const updatedAccounts = accounts.map((item) =>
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

    const updatedAccounts = accounts.map((item) =>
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

    const updatedAccounts = accounts.map((item) =>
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

  // UPDATE BALANCE

  function updateBalance(accountNumber, amount, type, source = "admin") {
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
    };

    const updatedAccounts = accounts.map((item) => {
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

    // GENERATE BALANCE NOTIFICATIONS

    const formattedAmount = formatNotificationAmount(value);

    const notificationTitles = {
      "admin-credit": "Account credited",
      "admin-debit": "Account debited",
      deposit: "Deposit successful",
      withdraw: "Withdrawal successful",
    };

    const notificationMessages = {
      "admin-credit": `Your account has been credited with ${formattedAmount} by Ledgr.`,
      "admin-debit": `Your account has been debited by ${formattedAmount} by Ledgr.`,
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

    addNotification({
      recipientId: "admin",
      type: transactionType,
      title: notificationTitles[transactionType],
      message: `${account.name}'s account was ${
        type === "credit" ? "credited" : "debited"
      } with ${formattedAmount}.`,
      reference: transaction.id,
    });

    return {
      success: true,
      message: `${transactionType} of ₦${value.toLocaleString()} successful`,
      transaction,
    };
  }

  // DEPOSIT

  function deposit(accountNumber, amount) {
    return updateBalance(accountNumber, amount, "credit", "customer");
  }

  // WITHDRAW

  function withdraw(accountNumber, amount) {
    return updateBalance(accountNumber, amount, "debit", "customer");
  }

  // TRANSFER

  function transfer(senderNumber, recipientNumber, amount) {
    const value = Number(amount);

    if (!Number.isFinite(value) || value <= 0) {
      return {
        success: false,
        message: "Enter a valid amount",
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
      sender: sender.name,
      senderNumber,
      senderBank: "Ledgr",
    };

    const updatedAccounts = accounts.map((account) => {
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

  // UPDATE ACCOUNT STATUS

  function updateAccountStatus(accountNumber, newStatus) {
    const validStatuses = ["active", "frozen", "suspended"];

    if (!validStatuses.includes(newStatus)) {
      return {
        success: false,
        message: "Invalid account status",
      };
    }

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

    const updatedAccounts = accounts.map((item) =>
      item.accountNumber === accountNumber
        ? { ...item, status: newStatus }
        : item,
    );

    updateAccounts(updatedAccounts);

    // GENERATE ACCOUNT STATUS NOTIFICATIONS

    const statusNotifications = {
      frozen: {
        title: "Account frozen",
        message:
          "Your account has been frozen. You can log in but cannot perform transactions.",
      },

      suspended: {
        title: "Account suspended",
        message:
          "Your account has been suspended. Contact Ledgr support for assistance.",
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
      reference: accountNumber,
    });

    // ADMIN NOTIFICATION

    addNotification({
      recipientId: "admin",
      type: `account-${newStatus}`,
      title: notification.title,
      message: `${account.name}'s account is now ${newStatus}.`,
      reference: accountNumber,
    });

    return {
      success: true,
      message: `${account.name}'s account is now ${newStatus}`,
    };
  }

  return (
    <AccountsContext.Provider
      value={{
        accounts,
        getAccount,
        getBeneficiaries,
        addBeneficiary,
        removeBeneficiary,
        updateBalance,
        updateAccountStatus,
        updateAccountProfile,
        updateAccountPassword,
        deposit,
        withdraw,
        transfer,
      }}
    >
      {children}
    </AccountsContext.Provider>
  );
}

export function useAccounts() {
  return useContext(AccountsContext);
}
