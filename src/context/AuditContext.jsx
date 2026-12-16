import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";

import {
  loadAuditLogs,
  recordAuditLog,
} from "../utils/auditStorage";

const AuditContext = createContext(null);

export function AuditProvider({ children }) {
  const [auditLogs, setAuditLogs] = useState(loadAuditLogs);

  // REFRESH AUDIT LOGS

  const refreshAuditLogs = useCallback(() => {
    setAuditLogs(loadAuditLogs());
  }, []);

  // RECORD ADMIN ACTIVITY

  const logActivity = useCallback(
    (data) => {
      try {
        const log = recordAuditLog(data);

        refreshAuditLogs();

        return log;
      } catch (error) {
        console.error("Failed to record audit log:", error);

        return null;
      }
    },
    [refreshAuditLogs],
  );

  // SYNCHRONIZE LOGS ACROSS BROWSER TABS

  useEffect(() => {
    function handleStorageChange(event) {
      if (
        event.key === "ledgr-audit-logs" ||
        event.key === null
      ) {
        refreshAuditLogs();
      }
    }

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener(
        "storage",
        handleStorageChange,
      );
    };
  }, [refreshAuditLogs]);

  return (
    <AuditContext.Provider
      value={{
        auditLogs,
        logActivity,
        refreshAuditLogs,
      }}
    >
      {children}
    </AuditContext.Provider>
  );
}

// CUSTOM AUDIT HOOK

export function useAudit() {
  const context = useContext(AuditContext);

  if (!context) {
    throw new Error(
      "useAudit must be used within an AuditProvider",
    );
  }

  return context;
}