const AUDIT_STORAGE_KEY = "ledgr-audit-logs";

// GET AUDIT LOGS

export function loadAuditLogs() {
  try {
    const logs = JSON.parse(
      localStorage.getItem(AUDIT_STORAGE_KEY) || "[]"
    );

    return Array.isArray(logs) ? logs : [];
  } catch {
    return [];
  }
}

// SAVE AUDIT LOGS

export function saveAuditLogs(logs) {
  localStorage.setItem(
    AUDIT_STORAGE_KEY,
    JSON.stringify(logs)
  );
}

// CREATE AUDIT LOG

export function createAuditLog({
  admin,
  actor = null,
  action,
  category,
  target = null,
  outcome = "success",
  description = "",
  details = {},
}) {
  return {
    id: crypto.randomUUID(),

    actor: actor ? {
      type: "customer",
      id: actor.id || actor.accountNumber || null,
      name: actor.name || "Unverified customer",
      role: actor.role || actor.type || "customer",
      accountNumber: actor.accountNumber || null,
    } : null,

    admin: {
      id: admin?.id || null,
      name: admin?.name || "Unknown administrator",
      username: admin?.username || null,
      role: admin?.adminRole || null,
    },

    action,
    category,
    target,
    outcome,
    description,
    details,

    timestamp: new Date().toISOString(),
  };
}

// RECORD AUDIT LOG

export function recordAuditLog(data) {
  const logs = loadAuditLogs();
  const newLog = createAuditLog(data);

  saveAuditLogs([newLog, ...logs]);

  return newLog;
}