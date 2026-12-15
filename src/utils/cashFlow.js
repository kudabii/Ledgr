// FILTER TRANSACTIONS BY DATE RANGE

export function filterCashFlowTransactions(
  transactions = [],
  period = "30days",
) {
  const now = new Date();
  const startDate = new Date(now);

  startDate.setHours(0, 0, 0, 0);

  switch (period) {
    case "today":
      break;

    case "7days":
      startDate.setDate(startDate.getDate() - 6);
      break;

    case "30days":
      startDate.setDate(startDate.getDate() - 29);
      break;

    case "all":
      break;

    default:
      return [];
  }

  return transactions.filter((transaction) => {
    const date = new Date(transaction.date);

    if (Number.isNaN(date.getTime()) || date > now) {
      return false;
    }

    return period === "all" || date >= startDate;
  });
}

// CALCULATE CASH FLOW SUMMARY

export function calculateCashFlow(transactions = []) {
  let inflow = 0;
  let outflow = 0;
  let creditCount = 0;
  let debitCount = 0;

  transactions.forEach((transaction) => {
    const amount = Number(
      transaction.total ?? transaction.amount,
    );

    if (!Number.isFinite(amount) || amount <= 0) {
      return;
    }

    if (transaction.type === "credit") {
      inflow += amount;
      creditCount++;
    }

    if (transaction.type === "debit") {
      outflow += amount;
      debitCount++;
    }
  });

  return {
    inflow: Math.round(inflow * 100) / 100,
    outflow: Math.round(outflow * 100) / 100,
    netCashFlow:
      Math.round((inflow - outflow) * 100) / 100,
    creditCount,
    debitCount,
    transactionCount: creditCount + debitCount,
  };
}

// GROUP CASH FLOW BY DATE

export function groupCashFlowByDate(transactions = []) {
  const grouped = new Map();

  transactions.forEach((transaction) => {
    const date = new Date(transaction.date);

    if (Number.isNaN(date.getTime())) return;

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    const dateKey = `${year}-${month}-${day}`;

    if (!grouped.has(dateKey)) {
      grouped.set(dateKey, []);
    }

    grouped.get(dateKey).push(transaction);
  });

  return Array.from(grouped.entries())
    .sort(([firstDate], [secondDate]) =>
      firstDate.localeCompare(secondDate),
    )
    .map(([date, dailyTransactions]) => {
      const { inflow, outflow, netCashFlow } =
        calculateCashFlow(dailyTransactions);

      return {
        date,
        inflow,
        outflow,
        netCashFlow,
      };
    });
}