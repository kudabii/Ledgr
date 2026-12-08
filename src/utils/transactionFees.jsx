export function calculateTransactionFee(type, amount) {
  const value = Number(amount);

  if (!Number.isFinite(value) || value <= 0) {
    return 0;
  }

  switch (type) {
    // FREE TRANSACTIONS

    case "deposit":
    case "admin-credit":
    case "admin-debit":
      return 0;

    // WITHDRAWAL

    case "withdraw":
      return 50;

    // INTERNAL TRANSFER

    case "internal-transfer":
      if (value <= 5000) return 0;
      if (value <= 50000) return 10;
      if (value <= 1000000) return 25;
      if (value <= 5000000) return 50;
      return 100;

    // EXTERNAL TRANSFER

    case "external-transfer":
      if (value <= 5000) return 10;
      if (value <= 50000) return 25;
      if (value <= 1000000) return 50;
      if (value <= 5000000) return 100;
      return 200;

    default:
      throw new Error("Invalid transaction type");
  }
}