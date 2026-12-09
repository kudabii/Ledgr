import { createContext, useContext, useState } from "react";
import { loadAccounts, saveAccounts } from "../data/storage";
import { calculateTransactionFee } from "../utils/transactionFees";
import { validateTransactionLimit } from "../utils/TransactionLimits";

const AccountsContext = createContext();

export function AccountsProvider({ children }) {
  const [accounts, setAccounts] = useState(loadAccounts);

  // UPDATE ACCOUNTS

  function updateAccounts(updatedAccounts) {
    setAccounts(updatedAccounts);
    saveAccounts(updatedAccounts);
  }

  // GET ACCOUNT

  function getAccount(accountNumber) {
    return accounts.find(
      (account) => account.accountNumber === accountNumber
    );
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
        beneficiary.bank === "Ledgr"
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
            beneficiaries: [
              ...beneficiaries,
              beneficiary,
            ],
          }
        : item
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

    const beneficiary = beneficiaries.find(
      (item) => item.id === beneficiaryId
    );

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
              (item) => item.id !== beneficiaryId
            ),
          }
        : item
    );

    updateAccounts(updatedAccounts);

    return {
      success: true,
      message: `${beneficiary.name} removed from beneficiaries`,
    };
  }

  // UPDATE BALANCE

  function updateBalance(
    accountNumber,
    amount,
    type,
    source = "admin"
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
        value
      );

      if (!limitResult.success) {
        return limitResult;
      }
    }

    // CALCULATE TRANSACTION FEE

    const fee = calculateTransactionFee(transactionType, value);

    const total =
      type === "credit" ? value - fee : value + fee;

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
          type === "credit"
            ? item.balance + total
            : item.balance - total,
        transactions: [...item.transactions, transaction],
      };
    });

    updateAccounts(updatedAccounts);

    return {
      success: true,
      message: `${transactionType} of ₦${value.toLocaleString()} successful`,
      transaction,
    };
  }

  // DEPOSIT

  function deposit(accountNumber, amount) {
    return updateBalance(
      accountNumber,
      amount,
      "credit",
      "customer"
    );
  }

  // WITHDRAW

  function withdraw(accountNumber, amount) {
    return updateBalance(
      accountNumber,
      amount,
      "debit",
      "customer"
    );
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

    const limitResult = validateTransactionLimit(
      sender,
      "transfer",
      value
    );

    if (!limitResult.success) {
      return limitResult;
    }

    // CALCULATE TRANSACTION FEE

    const fee = calculateTransactionFee(
      "internal-transfer",
      value
    );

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
          transactions: [
            ...account.transactions,
            senderTransaction,
          ],
        };
      }

      if (account.accountNumber === recipientNumber) {
        return {
          ...account,
          balance: account.balance + value,
          transactions: [
            ...account.transactions,
            recipientTransaction,
          ],
        };
      }

      return account;
    });

    updateAccounts(updatedAccounts);

    return {
      success: true,
      message: `₦${value.toLocaleString()} successfully transferred to ${recipient.name}`,
      transaction: senderTransaction,
    };
  }

  // UPDATE ACCOUNT STATUS

  function updateAccountStatus(accountNumber, newStatus) {
    const validStatuses = [
      "active",
      "frozen",
      "suspended",
    ];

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

    if (
      account.status !== "active" &&
      newStatus !== "active"
    ) {
      return {
        success: false,
        message: "Restore the account to active first",
      };
    }

    const updatedAccounts = accounts.map((item) =>
      item.accountNumber === accountNumber
        ? { ...item, status: newStatus }
        : item
    );

    updateAccounts(updatedAccounts);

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