export const transactionLabels = {
  deposit: "Deposit",
  withdraw: "Withdrawal",
  "internal-transfer": "Internal Transfer",
  "external-transfer": "External Transfer",
  "admin-credit": "Admin Credit",
  "admin-debit": "Admin Debit",
};

// FORMAT CURRENCY

export function formatCurrency(amount) {
  return Number(amount)
    .toLocaleString("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
    .replace(/₦\s*/g, "₦\u202F");
}

// FORMAT TRANSACTION DATE

export function formatDate(date) {
  return new Date(date).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  });
}

// SORT TRANSACTIONS

export function sortTransactions(transactions) {
  return [...transactions].sort(
    (a, b) => new Date(b.date) - new Date(a.date),
  );
}