// GET LOCAL DATE

function getLocalDate(date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(date));
}

// CONVERT AMOUNT TO KOBO

function toKobo(amount) {
  return Math.round(Number(amount) * 100);
}

// CONVERT KOBO TO NAIRA

function toNaira(amount) {
  return amount / 100;
}

// GET ACTUAL TRANSACTION VALUE

function getTransactionValue(transaction) {
  const amount = toKobo(transaction.amount);
  const fee = toKobo(transaction.fee ?? 0);

  return transaction.type === "credit"
    ? amount - fee
    : -(amount + fee);
}

// GENERATE ACCOUNT STATEMENT

export function generateStatement(account, startDate, endDate) {
  const today = getLocalDate(new Date());

  if (!account) {
    return {
      success: false,
      message: "Account not found",
    };
  }

  if (!startDate || !endDate) {
    return {
      success: false,
      message: "Select a start and end date",
    };
  }

  if (startDate > endDate) {
    return {
      success: false,
      message: "Start date cannot be after end date",
    };
  }

  if (endDate > today) {
    return {
      success: false,
      message: "End date cannot be in the future",
    };
  }

  const transactions = [...(account.transactions ?? [])].sort(
    (a, b) => new Date(a.date) - new Date(b.date),
  );

  // CALCULATE OPENING BALANCE

  const transactionsFromStart = transactions.filter(
    (transaction) =>
      getLocalDate(transaction.date) >= startDate,
  );

  const openingBalance =
    toKobo(account.balance) -
    transactionsFromStart.reduce(
      (total, transaction) =>
        total + getTransactionValue(transaction),
      0,
    );

  // FILTER STATEMENT TRANSACTIONS

  const statementTransactions = transactions.filter(
    (transaction) => {
      const transactionDate = getLocalDate(transaction.date);

      return (
        transactionDate >= startDate &&
        transactionDate <= endDate
      );
    },
  );

  let totalCredits = 0;
  let totalDebits = 0;
  let totalFees = 0;
  let runningBalance = openingBalance;

  // CALCULATE RUNNING BALANCE

  const statementRows = statementTransactions.map(
    (transaction) => {
      const amount = toKobo(transaction.amount);
      const fee = toKobo(transaction.fee ?? 0);

      const isCredit = transaction.type === "credit";

      const credit = isCredit ? amount : 0;
      const debit = isCredit ? 0 : amount;

      totalCredits += credit;
      totalDebits += debit;
      totalFees += fee;

      runningBalance += getTransactionValue(transaction);

      return {
        ...transaction,
        credit: toNaira(credit),
        debit: toNaira(debit),
        fee: toNaira(fee),
        runningBalance: toNaira(runningBalance),
      };
    },
  );

  return {
    success: true,
    statement: {
      accountName: account.name,
      accountNumber: account.accountNumber,
      accountType: account.type,
      startDate,
      endDate,
      generatedAt: new Date().toISOString(),
      openingBalance: toNaira(openingBalance),
      closingBalance: toNaira(runningBalance),
      totalCredits: toNaira(totalCredits),
      totalDebits: toNaira(totalDebits),
      totalFees: toNaira(totalFees),
      transactionCount: statementRows.length,
      transactions: statementRows,
    },
  };
}