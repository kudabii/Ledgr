import sampleAccounts from "./accounts";

const STORAGE_KEY = "ledgr-accounts";

export function loadAccounts() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved) {
    return JSON.parse(saved);
  }

  saveAccounts(sampleAccounts);
  return sampleAccounts;
}

export function saveAccounts(accounts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
}