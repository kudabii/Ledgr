// GET DATE IN NIGERIAN TIMEZONE

function getLocalDate(date) {
  return new Date(date).toLocaleDateString("en-CA", {
    timeZone: "Africa/Lagos",
  });
}

// GET ALL UNIQUE TRANSACTIONS

export function getUniqueTransactions(accounts) {
  const transactions = accounts.flatMap(
    (account) => account.transactions
  );

  const uniqueTransactions = new Map();

  transactions.forEach((transaction) => {
    if (!uniqueTransactions.has(transaction.id)) {
      uniqueTransactions.set(transaction.id, transaction);
    }
  });

  return Array.from(uniqueTransactions.values());
}

// GET TODAY'S TRANSACTIONS

export function getDailyTransactions(accounts) {
  const today = getLocalDate(new Date());

  return getUniqueTransactions(accounts).filter(
    (transaction) => getLocalDate(transaction.date) === today
  );
}

// CALCULATE DAILY TRANSACTION METRICS

export function getDailyTransactionMetrics(accounts) {
  const dailyTransactions = getDailyTransactions(accounts);

  const transactionCount = dailyTransactions.length;

  const transactionVolume = dailyTransactions.reduce(
    (total, transaction) => total + Number(transaction.amount),
    0
  );

  return {
    transactionCount,
    transactionVolume,
  };
}