import { formatCurrency } from "./transactionUtils";

export const transactionLimits = {
  individual: {
    deposit: {
      single: 500000,
      daily: 2000000,
    },
    withdraw: {
      single: 200000,
      daily: 500000,
    },
    transfer: {
      single: 500000,
      daily: 1000000,
    },
  },

  business: {
    deposit: {
      single: 10000000,
      daily: 50000000,
    },
    withdraw: {
      single: 2000000,
      daily: 10000000,
    },
    transfer: {
      single: 10000000,
      daily: 50000000,
    },
  },
};

// GET TRANSACTION LIMIT

export function getTransactionLimit(accountType, operation) {
  return transactionLimits[accountType]?.[operation];
}

// GET TRANSACTION DATE

function getTransactionDate(date) {
  return new Date(date).toLocaleDateString("en-CA", {
    timeZone: "Africa/Lagos",
  });
}

// GET DAILY TRANSACTION TOTAL

export function getDailyTransactionTotal(account, operation) {
  const today = getTransactionDate(new Date());

  return account.transactions
    .filter((transaction) => {
      const isToday =
        getTransactionDate(transaction.date) === today;

      if (!isToday) return false;

      if (operation === "transfer") {
        return (
          transaction.type === "debit" &&
          (transaction.transactionType === "internal-transfer" ||
            transaction.transactionType === "external-transfer")
        );
      }

      return transaction.transactionType === operation;
    })
    .reduce((total, transaction) => {
      return total + Number(transaction.amount);
    }, 0);
}

// VALIDATE TRANSACTION LIMIT

export function validateTransactionLimit(
  account,
  operation,
  amount
) {
  const value = Number(amount);

  if (!Number.isFinite(value) || value <= 0) {
    return {
      success: false,
      message: "Enter a valid amount",
    };
  }

  const limit = getTransactionLimit(account.type, operation);

  if (!limit) {
    return {
      success: false,
      message: "Invalid transaction limit",
    };
  }

  // CHECK SINGLE TRANSACTION LIMIT

  if (value > limit.single) {
    return {
      success: false,
      message: `Single ${operation} limit is ${formatCurrency(limit.single)}`,
    };
  }

  // CHECK DAILY TRANSACTION LIMIT

  const dailyTotal = getDailyTransactionTotal(account, operation);

  const remainingLimit = Math.max(0, limit.daily - dailyTotal);

  if (value > remainingLimit) {
    return {
      success: false,
      message: `Daily ${operation} limit exceeded. Remaining limit: ${formatCurrency(remainingLimit)}`,
    };
  }

  return {
    success: true,
  };
}