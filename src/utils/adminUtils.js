// GET DATE IN NIGERIAN TIMEZONE

function getLocalDate(date) {
  return new Date(date).toLocaleDateString("en-CA", {
    timeZone: "Africa/Lagos",
  });
}

// SHIFT A CALENDAR DATE

function shiftDate(date, days) {
  const result = new Date(`${date}T00:00:00Z`);

  result.setUTCDate(result.getUTCDate() + days);

  return result.toISOString().slice(0, 10);
}

// GET ALL UNIQUE TRANSACTIONS

export function getUniqueTransactions(accounts) {
  const uniqueTransactions = new Map();

  accounts.forEach((account) => {
    account.transactions.forEach((transaction) => {
      const existingTransaction = uniqueTransactions.get(
        transaction.id,
      );

      const transactionRecord = {
        ...transaction,
        customerName: account.name,
        customerAccountNumber: account.accountNumber,
        customerType: account.type,
      };

      if (
        !existingTransaction ||
        (transaction.transactionType === "internal-transfer" &&
          transaction.type === "debit")
      ) {
        uniqueTransactions.set(
          transaction.id,
          transactionRecord,
        );
      }
    });
  });

  return Array.from(uniqueTransactions.values());
}

// GET DATE RANGE

export function getDateRange(
  period = "today",
  customStart = "",
  customEnd = "",
) {
  const today = getLocalDate(new Date());

  const firstDayOfMonth = `${today.slice(0, 7)}-01`;

  const lastDayOfPreviousMonth = shiftDate(
    firstDayOfMonth,
    -1,
  );

  const firstDayOfPreviousMonth =
    `${lastDayOfPreviousMonth.slice(0, 7)}-01`;

  switch (period) {
    case "today":
      return {
        startDate: today,
        endDate: today,
      };

    case "yesterday":
      return {
        startDate: shiftDate(today, -1),
        endDate: shiftDate(today, -1),
      };

    case "7":
      return {
        startDate: shiftDate(today, -6),
        endDate: today,
      };

    case "30":
      return {
        startDate: shiftDate(today, -29),
        endDate: today,
      };

    case "this-month":
      return {
        startDate: firstDayOfMonth,
        endDate: today,
      };

    case "last-month":
      return {
        startDate: firstDayOfPreviousMonth,
        endDate: lastDayOfPreviousMonth,
      };

    case "custom":
      return {
        startDate: customStart,
        endDate: customEnd,
      };

    case "all":
      return {
        startDate: "",
        endDate: "",
      };

    default:
      return {
        startDate: today,
        endDate: today,
      };
  }
}

// FILTER TRANSACTIONS BY PERIOD

export function filterTransactionsByPeriod(
  transactions,
  period = "today",
  customStart = "",
  customEnd = "",
) {
  const { startDate, endDate } = getDateRange(
    period,
    customStart,
    customEnd,
  );

  if (
    period === "custom" &&
    (!startDate || !endDate || startDate > endDate)
  ) {
    return [];
  }

  return transactions.filter((transaction) => {
    const transactionDate = getLocalDate(transaction.date);

    const matchesStart =
      !startDate || transactionDate >= startDate;

    const matchesEnd =
      !endDate || transactionDate <= endDate;

    return matchesStart && matchesEnd;
  });
}

// GET TRANSACTIONS FOR A SELECTED PERIOD

export function getTransactionsByPeriod(
  accounts,
  period = "today",
  customStart = "",
  customEnd = "",
) {
  return filterTransactionsByPeriod(
    getUniqueTransactions(accounts),
    period,
    customStart,
    customEnd,
  );
}

// CALCULATE TRANSACTION METRICS

export function getTransactionMetrics(
  accounts,
  period = "today",
  customStart = "",
  customEnd = "",
) {
  const transactions = getTransactionsByPeriod(
    accounts,
    period,
    customStart,
    customEnd,
  );

  const transactionCount = transactions.length;

  const transactionVolume = transactions.reduce(
    (total, transaction) =>
      total + Number(transaction.amount),
    0,
  );

  return {
    transactionCount,
    transactionVolume,
  };
}

// GET TODAY'S TRANSACTIONS

export function getDailyTransactions(accounts) {
  return getTransactionsByPeriod(accounts, "today");
}

// CALCULATE DAILY TRANSACTION METRICS

export function getDailyTransactionMetrics(accounts) {
  return getTransactionMetrics(accounts, "today");
}