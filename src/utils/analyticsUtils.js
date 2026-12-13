import {
  getUniqueTransactions,
  filterTransactionsByPeriod,
  getDateRange,
} from "./adminUtils";

import { transactionLabels } from "./transactionUtils";

// FORMAT LOCAL DATE

function getLocalDate(date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(date));

  const year = parts.find((part) => part.type === "year").value;
  const month = parts.find((part) => part.type === "month").value;
  const day = parts.find((part) => part.type === "day").value;

  return `${year}-${month}-${day}`;
}

// SHIFT DATE

function shiftDate(date, days) {
  const currentDate = new Date(`${date}T00:00:00Z`);

  currentDate.setUTCDate(currentDate.getUTCDate() + days);

  return currentDate.toISOString().slice(0, 10);
}

// CHECK TRANSFER TYPE

function isTransfer(type) {
  return (
    type === "internal-transfer" ||
    type === "external-transfer"
  );
}

// GET FILTERED ANALYTICS TRANSACTIONS

export function getAnalyticsTransactions(
  accounts,
  period = "all",
  startDate = "",
  endDate = "",
) {
  const transactions = getUniqueTransactions(accounts);

  return filterTransactionsByPeriod(
    transactions,
    period,
    startDate,
    endDate,
  );
}

// CALCULATE ANALYTICS SUMMARY

export function getAnalyticsSummary(transactions) {
  return transactions.reduce(
    (summary, transaction) => {
      const amount = Number(transaction.amount);
      const fee = Number(transaction.fee || 0);
      const type = transaction.transactionType;

      summary.totalTransactions += 1;
      summary.totalVolume += amount;
      summary.totalRevenue += fee;

      if (type === "deposit") {
        summary.totalDeposits += amount;
      }

      if (type === "withdraw") {
        summary.totalWithdrawals += amount;
      }

      if (isTransfer(type)) {
        summary.totalTransfers += amount;
      }

      return summary;
    },
    {
      totalTransactions: 0,
      totalVolume: 0,
      totalRevenue: 0,
      totalDeposits: 0,
      totalWithdrawals: 0,
      totalTransfers: 0,
    },
  );
}

// GET TRANSACTION BREAKDOWN

export function getTransactionBreakdown(transactions) {
  const breakdown = {};

  transactions.forEach((transaction) => {
    const type = transaction.transactionType;

    if (!breakdown[type]) {
      breakdown[type] = {
        type,
        name: transactionLabels[type] || type,
        count: 0,
        volume: 0,
        revenue: 0,
      };
    }

    breakdown[type].count += 1;
    breakdown[type].volume += Number(transaction.amount);
    breakdown[type].revenue += Number(transaction.fee || 0);
  });

  return Object.values(breakdown);
}

// GET DAILY TRANSACTION ACTIVITY

export function getDailyTransactionActivity(
  transactions,
  period = "all",
  startDate = "",
  endDate = "",
) {
  const activity = {};

  if (
    period === "custom" &&
    (!startDate || !endDate || startDate > endDate)
  ) {
    return [];
  }

  const transactionDates = transactions
    .map((transaction) => getLocalDate(transaction.date))
    .sort();

  let rangeStart;
  let rangeEnd;

  if (period === "all") {
    if (transactionDates.length === 0) return [];

    rangeStart = transactionDates[0];
    rangeEnd = getLocalDate(new Date());

    const minimumStart = shiftDate(rangeEnd, -6);

    if (rangeStart > minimumStart) {
      rangeStart = minimumStart;
    }
  } else {
    const range = getDateRange(
      period,
      startDate,
      endDate,
    );

    rangeStart = range.startDate;
    rangeEnd = range.endDate;
  }

  if (!rangeStart || !rangeEnd || rangeStart > rangeEnd) {
    return [];
  }

  // INITIALIZE DAILY METRICS

  let currentDate = rangeStart;

  while (currentDate <= rangeEnd) {
    activity[currentDate] = {
      date: currentDate,

      volume: 0,
      count: 0,
      revenue: 0,

      deposits: 0,
      withdrawals: 0,
      transfers: 0,

      depositCount: 0,
      withdrawalCount: 0,
      transferCount: 0,
    };

    currentDate = shiftDate(currentDate, 1);
  }

  // POPULATE DAILY METRICS

  transactions.forEach((transaction) => {
    const date = getLocalDate(transaction.date);
    const type = transaction.transactionType;
    const amount = Number(transaction.amount);
    const fee = Number(transaction.fee || 0);

    const day = activity[date];

    if (!day) return;

    day.volume += amount;
    day.count += 1;
    day.revenue += fee;

    if (type === "deposit") {
      day.deposits += amount;
      day.depositCount += 1;
    }

    if (type === "withdraw") {
      day.withdrawals += amount;
      day.withdrawalCount += 1;
    }

    if (isTransfer(type)) {
      day.transfers += amount;
      day.transferCount += 1;
    }
  });

  return Object.values(activity).sort((a, b) =>
    a.date.localeCompare(b.date),
  );
}

// GET ACCOUNT TYPE ACTIVITY

export function getAccountTypeActivity(transactions, accounts) {
  const activity = {
    individual: {
      type: "individual",
      name: "Individual",
      count: 0,
      volume: 0,
      revenue: 0,
    },
    business: {
      type: "business",
      name: "Business",
      count: 0,
      volume: 0,
      revenue: 0,
    },
  };

  transactions.forEach((transaction) => {
    const account = accounts.find(
      (account) =>
        account.accountNumber === transaction.accountNumber,
    );

    if (!account || !activity[account.type]) return;

    const group = activity[account.type];

    group.count += 1;
    group.volume += Number(transaction.amount);
    group.revenue += Number(transaction.fee || 0);
  });

  return Object.values(activity);
}

// GET REVENUE BREAKDOWN

export function getRevenueBreakdown(transactions) {
  return getTransactionBreakdown(transactions)
    .filter((item) => item.revenue > 0)
    .sort((a, b) => b.revenue - a.revenue);
}