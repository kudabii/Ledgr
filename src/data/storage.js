import sampleAccounts from "./accounts";

const STORAGE_KEY = "ledgr-accounts";
const REMEMBER_KEY = "ledgr-remembered-customer";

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

// PREVIOUS DOTTED EMAIL USERNAMES

const previousEmailUsernames = {
  "1000000001": "amina.bello",
  "1000000004": "david.adeyemi",
  "1000000003": "tunde.ogunleye",
  "1000000005": "khalid.okorejior",
  "1000000006": "ashraff.ibrahim",
  "1000000007": "ayuba.ibrahim",
  "1000000008": "musa.sabo",
  "1000000010": "timini.adekoya",
};

// NORMALIZE EMAIL

function normalizeEmail(email) {
  return typeof email === "string"
    ? email.trim().toLowerCase()
    : "";
}

// GENERATE UNIQUE EMAIL

function getUniqueEmail(account, usedEmails) {
  let email = normalizeEmail(account.email);

  if (!email || usedEmails.has(email)) {
    email = `${account.accountNumber}@ledgr.com`;
  }

  let suffix = 1;

  while (usedEmails.has(email)) {
    email = `${account.accountNumber}.${suffix}@ledgr.com`;
    suffix++;
  }

  usedEmails.add(email);

  return email;
}

// IDENTIFY PREVIOUSLY GENERATED EMAILS

function isGeneratedEmail(account, sampleAccount) {
  const email = normalizeEmail(account.email);

  if (!email) return true;

  const accountNumber = account.accountNumber;

  const preferredEmail = normalizeEmail(
    sampleAccount?.email,
  );

  const previousDemoEmail = preferredEmail.replace(
    "@ledgr.com",
    "@example.com",
  );

  const previousUsername =
    previousEmailUsernames[accountNumber];

  const previousDottedEmails = previousUsername
    ? [
        `${previousUsername}@ledgr.com`,
        `${previousUsername}@example.com`,
      ]
    : [];

  return (
    email === `${accountNumber}@ledgr.com` ||
    email === `${accountNumber}@example.com` ||
    email === previousDemoEmail ||
    previousDottedEmails.includes(email) ||
    (
      email.startsWith(`${accountNumber}.`) &&
      (
        email.endsWith("@ledgr.com") ||
        email.endsWith("@example.com")
      )
    )
  );
}

// LOAD ACCOUNTS

export function loadAccounts() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    saveAccounts(sampleAccounts);

    return sampleAccounts;
  }

  const existingAccounts = JSON.parse(saved);

  let accountsUpdated = false;

  // TRACK EXISTING EMAIL ADDRESSES

  const usedEmails = new Set(
    existingAccounts
      .map((account) => normalizeEmail(account.email))
      .filter(Boolean),
  );

  // UPDATE EXISTING ACCOUNTS

  const correctedAccounts = existingAccounts.map(
    (account) => {
      const updatedAccount = { ...account };

      // CORRECT ACCOUNT NAMES

      const correction =
        nameCorrections[account.accountNumber];

      if (correction) {
        const nameWithoutTitle = account.name
          .replace(/^Engr\.?\s+/i, "")
          .trim();

        if (
          correction.oldNames.includes(nameWithoutTitle) &&
          account.name !== correction.newName
        ) {
          updatedAccount.name = correction.newName;

          accountsUpdated = true;
        }
      }

      // FIND MATCHING SAMPLE ACCOUNT

      const sampleAccount = sampleAccounts.find(
        (sample) =>
          sample.accountNumber === account.accountNumber,
      );

      // MIGRATE PREVIOUS EMAIL FORMATS

      if (
        sampleAccount?.email &&
        isGeneratedEmail(account, sampleAccount)
      ) {
        const currentEmail = normalizeEmail(account.email);

        const preferredEmail = normalizeEmail(
          sampleAccount.email,
        );

        if (
          currentEmail !== preferredEmail &&
          !usedEmails.has(preferredEmail)
        ) {
          updatedAccount.email = preferredEmail;

          usedEmails.add(preferredEmail);

          accountsUpdated = true;
        } else if (!currentEmail) {
          updatedAccount.email = getUniqueEmail(
            sampleAccount,
            usedEmails,
          );

          accountsUpdated = true;
        }
      }

      return updatedAccount;
    },
  );

  // FIND NEW SAMPLE ACCOUNTS

  const newAccounts = sampleAccounts
    .filter(
      (sampleAccount) =>
        !correctedAccounts.some(
          (account) =>
            account.accountNumber ===
            sampleAccount.accountNumber,
        ),
    )
    .map((account) => ({
      ...account,
      email: getUniqueEmail(account, usedEmails),
    }));

  // MERGE EXISTING AND NEW ACCOUNTS

  const updatedAccounts = [
    ...correctedAccounts,
    ...newAccounts,
  ];

  // SAVE UPDATED ACCOUNTS

  if (accountsUpdated || newAccounts.length > 0) {
    saveAccounts(updatedAccounts);
  }

  // MIGRATE REMEMBERED CUSTOMER IDENTIFIER

  const rememberedIdentifier = normalizeEmail(
    localStorage.getItem(REMEMBER_KEY),
  );

  if (rememberedIdentifier) {
    const previousAccount = existingAccounts.find(
      (account) =>
        account.accountNumber === rememberedIdentifier ||
        normalizeEmail(account.email) ===
          rememberedIdentifier,
    );

    if (previousAccount) {
      const updatedAccount = updatedAccounts.find(
        (account) =>
          account.accountNumber ===
          previousAccount.accountNumber,
      );

      if (updatedAccount?.email) {
        localStorage.setItem(
          REMEMBER_KEY,
          updatedAccount.email,
        );
      }
    }
  }

  return updatedAccounts;
}

// SAVE ACCOUNTS

export function saveAccounts(accounts) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(accounts),
  );
}