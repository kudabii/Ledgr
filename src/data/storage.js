import sampleAccounts from "./accounts";

const STORAGE_KEY = "ledgr-accounts";

// LOAD ACCOUNTS

export function loadAccounts() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved) {
    const existingAccounts = JSON.parse(saved);

    // FIND NEW ACCOUNTS

    const newAccounts = sampleAccounts.filter(
      (sampleAccount) =>
        !existingAccounts.some(
          (account) =>
            account.accountNumber === sampleAccount.accountNumber
        )
    );

    // MERGE EXISTING AND NEW ACCOUNTS

    const updatedAccounts = [
      ...existingAccounts,
      ...newAccounts,
    ];

    if (newAccounts.length > 0) {
      saveAccounts(updatedAccounts);
    }

    return updatedAccounts;
  }

  saveAccounts(sampleAccounts);

  return sampleAccounts;
}

// SAVE ACCOUNTS

export function saveAccounts(accounts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
}