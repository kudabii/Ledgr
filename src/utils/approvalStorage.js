const STORAGE_KEY = "ledgr-approval-requests";

// LOAD APPROVAL REQUESTS

export function loadApprovalRequests() {
  const storedRequests = localStorage.getItem(STORAGE_KEY);

  if (!storedRequests) {
    return [];
  }

  try {
    const requests = JSON.parse(storedRequests);

    return Array.isArray(requests) ? requests : [];
  } catch (error) {
    console.error("Unable to load approval requests:", error);

    return [];
  }
}

// SAVE APPROVAL REQUESTS

export function saveApprovalRequests(requests) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(requests),
  );
}

// CREATE APPROVAL REQUEST

export function createApprovalRequest({
  account,
  requestedStatus,
  reason,
  resolution,
  maker,
}) {
  return {
    id: crypto.randomUUID(),

    type: "account-status-change",

    accountNumber: account.accountNumber,
    accountName: account.name,
    accountType: account.type,

    currentStatus: account.status,
    requestedStatus,

    reason: reason?.trim() || "",
    resolution: resolution?.trim() || "",

    status: "pending",

    maker: {
      id: maker.id,
      name: maker.name,
      username: maker.username,
    },

    checker: null,

    createdAt: new Date().toISOString(),
    reviewedAt: null,

    reviewNote: "",
  };
}
