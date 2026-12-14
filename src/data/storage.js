import sampleAccounts from "./accounts";

const STORAGE_KEY = "ledgr-accounts";

// ACCOUNT NAME CORRECTIONS

const nameCorrections = {
  "1000000006": {
    oldNames: ["Ashraff Ibrahim"],
    newName: "Ashraff Ibrahim",
  },
  "1000000007": {
    oldNames: ["Ibrahim Ayuba", "Ayuba Ibrahim"],
    newName: "Ayuba Ibrahim",
  },
};

// LOAD ACCOUNTS

export function loadAccounts() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved) {
    const existingAccounts = JSON.parse(saved);

    // CORRECT EXISTING ACCOUNT NAMES

    let namesUpdated = false;

    const correctedAccounts = existingAccounts.map((account) => {
      const correction = nameCorrections[account.accountNumber];

      if (!correction) {
        return account;
      }

      const nameWithoutTitle = account.name
        .replace(/^Engr\.?\s+/i, "")
        .trim();

      if (
        correction.oldNames.includes(nameWithoutTitle) &&
        account.name !== correction.newName
      ) {
        namesUpdated = true;

        return {
          ...account,
          name: correction.newName,
        };
      }

      return account;
    });

    // FIND NEW ACCOUNTS

    const newAccounts = sampleAccounts.filter(
      (sampleAccount) =>
        !correctedAccounts.some(
          (account) =>
            account.accountNumber === sampleAccount.accountNumber
        )
    );

    // MERGE EXISTING AND NEW ACCOUNTS

    const updatedAccounts = [
      ...correctedAccounts,
      ...newAccounts,
    ];

    if (newAccounts.length > 0 || namesUpdated) {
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