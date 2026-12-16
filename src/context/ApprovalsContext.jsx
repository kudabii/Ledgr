import {
  createContext,
  useContext,
  useState,
  useRef,
} from "react";

import { useAuth } from "./AuthContext";
import { useAccounts } from "./AccountsContext";
import { useAudit } from "./AuditContext";

import {
  loadApprovalRequests,
  saveApprovalRequests,
  createApprovalRequest,
} from "../utils/approvalStorage";

const ApprovalsContext = createContext(null);

export function ApprovalsProvider({ children }) {
  const { user } = useAuth();

  const { getAccount, updateAccountStatus } = useAccounts();

  const { logActivity } = useAudit();

  const [requests, setRequests] = useState(
    loadApprovalRequests,
  );

  const requestsRef = useRef(requests);

  const isAdmin = user?.role === "admin";

  const isChecker =
    isAdmin && user?.adminRole === "checker";

  // RECORD APPROVAL ACTIVITY

  function logApprovalActivity({
    action,
    outcome = "success",
    description,
    request = null,
    accountNumber = null,
    requestedStatus = null,
    details = {},
  }) {
    const targetAccountNumber =
      request?.accountNumber || accountNumber;

    const account = targetAccountNumber
      ? getAccount(targetAccountNumber)
      : null;

    return logActivity({
      admin: isAdmin ? user : null,
      action,
      category: "account-status",
      outcome,
      description,

      target: {
        type: "customer",
        id: targetAccountNumber || null,
        name:
          request?.accountName ||
          account?.name ||
          "Unknown customer",
        accountNumber: targetAccountNumber || null,
      },

      details: {
        approvalId: request?.id || null,

        previousStatus:
          request?.currentStatus ||
          account?.status ||
          null,

        requestedStatus:
          request?.requestedStatus ||
          requestedStatus ||
          null,

        maker: request?.maker || null,

        ...details,
      },
    });
  }

  // RECORD FAILED APPROVAL ACTIVITY

  function approvalFailure(
    action,
    message,
    context = {},
  ) {
    logApprovalActivity({
      action,
      outcome: "failed",
      description: message,
      ...context,
    });

    return {
      success: false,
      message,
    };
  }

  // UPDATE AND PERSIST REQUESTS

  function updateRequests(updatedRequests) {
    saveApprovalRequests(updatedRequests);

    requestsRef.current = updatedRequests;

    setRequests(updatedRequests);
  }

  // GET PENDING REQUEST FOR AN ACCOUNT

  function getPendingRequest(accountNumber) {
    return (
      requestsRef.current.find(
        (request) =>
          request.accountNumber === accountNumber &&
          request.status === "pending",
      ) || null
    );
  }

  // SUBMIT ACCOUNT STATUS REQUEST

  function submitStatusRequest(
    accountNumber,
    requestedStatus,
    details = {},
  ) {
    const auditContext = {
      accountNumber,
      requestedStatus,
    };

    if (!isAdmin || !user.id) {
      return approvalFailure(
        "status-request-submitted",
        "Unauthorized administrator",
        auditContext,
      );
    }

    const validStatuses = [
      "active",
      "frozen",
      "suspended",
    ];

    if (!validStatuses.includes(requestedStatus)) {
      return approvalFailure(
        "status-request-submitted",
        "Invalid account status",
        auditContext,
      );
    }

    const account = getAccount(accountNumber);

    if (!account) {
      return approvalFailure(
        "status-request-submitted",
        "Account not found",
        auditContext,
      );
    }

    if (account.status === requestedStatus) {
      return approvalFailure(
        "status-request-submitted",
        `Account is already ${requestedStatus}`,
        auditContext,
      );
    }

    if (
      account.status !== "active" &&
      requestedStatus !== "active"
    ) {
      return approvalFailure(
        "status-request-submitted",
        "Restore the account to active first",
        auditContext,
      );
    }

    if (getPendingRequest(accountNumber)) {
      return approvalFailure(
        "status-request-submitted",
        "This account already has a pending approval request.",
        auditContext,
      );
    }

    const reason = String(details.reason ?? "").trim();

    const resolution = String(
      details.resolution ?? "",
    ).trim();

    const requiresRestrictionDetails =
      requestedStatus === "frozen" ||
      requestedStatus === "suspended";

    if (
      requiresRestrictionDetails &&
      (!reason || !resolution)
    ) {
      return approvalFailure(
        "status-request-submitted",
        "Provide a restriction reason and resolution instructions.",
        auditContext,
      );
    }

    if (reason.length > 500 || resolution.length > 500) {
      return approvalFailure(
        "status-request-submitted",
        "Reason and resolution cannot exceed 500 characters each.",
        auditContext,
      );
    }

    const request = createApprovalRequest({
      account,
      requestedStatus,
      reason,
      resolution,
      maker: user,
    });

    updateRequests([
      request,
      ...requestsRef.current,
    ]);

    // RECORD SUCCESSFUL REQUEST SUBMISSION

    logApprovalActivity({
      action: "status-request-submitted",
      description: `Administrator submitted a request to change ${account.name}'s account status from ${account.status} to ${requestedStatus}.`,
      request,

      details: {
        approvalStatus: "pending",
        reason,
        resolution,
        accountStatusChanged: false,
      },
    });

    return {
      success: true,
      message: "Request submitted for approval.",
      request,
    };
  }

  // VALIDATE CHECKER PERMISSIONS

  function validateReview(requestId) {
    if (!isChecker || !user.id) {
      return {
        success: false,
        message:
          "You are not authorized to review approval requests.",
      };
    }

    const request = requestsRef.current.find(
      (item) => item.id === requestId,
    );

    if (!request) {
      return {
        success: false,
        message: "Approval request not found",
      };
    }

    if (request.status !== "pending") {
      return {
        success: false,
        message:
          "This request has already been reviewed.",
      };
    }

    if (request.maker.id === user.id) {
      return {
        success: false,
        message:
          "You cannot review your own approval request.",
      };
    }

    return {
      success: true,
      request,
    };
  }

  // RECORD APPROVAL DECISION

  function recordDecision(
    requestId,
    status,
    reviewNote = "",
  ) {
    const updatedRequests = requestsRef.current.map(
      (request) =>
        request.id === requestId
          ? {
              ...request,

              status,

              checker: {
                id: user.id,
                name: user.name,
                username: user.username,
              },

              reviewedAt: new Date().toISOString(),

              reviewNote: reviewNote.trim(),
            }
          : request,
    );

    updateRequests(updatedRequests);
  }

  // APPROVE REQUEST

  function approveRequest(requestId, reviewNote = "") {
    const validation = validateReview(requestId);

    if (!validation.success) {
      const request = requestsRef.current.find(
        (item) => item.id === requestId,
      );

      return approvalFailure(
        "status-request-approved",
        validation.message,
        {
          request,
          details: {
            approvalId: requestId,
          },
        },
      );
    }

    const { request } = validation;

    const note = String(reviewNote ?? "").trim();

    if (note.length > 500) {
      return approvalFailure(
        "status-request-approved",
        "Review notes cannot exceed 500 characters.",
        { request },
      );
    }

    const account = getAccount(request.accountNumber);

    if (!account) {
      return approvalFailure(
        "status-request-approved",
        "Customer account no longer exists.",
        { request },
      );
    }

    if (account.status !== request.currentStatus) {
      return approvalFailure(
        "status-request-approved",
        "The account status has changed since this request was submitted. Reject this request and submit a new one.",
        {
          request,
          details: {
            actualAccountStatus: account.status,
          },
        },
      );
    }

    const result = updateAccountStatus(
      request.accountNumber,
      request.requestedStatus,
      {
        reason: request.reason,
        resolution: request.resolution,
        approvalId: request.id,
        maker: request.maker,
        checker: {
          id: user.id,
          name: user.name,
          username: user.username,
        },
      },
    );

    if (!result.success) {
      logApprovalActivity({
        action: "status-request-approved",
        outcome: "failed",
        description: result.message,
        request,
      });

      return result;
    }

    recordDecision(
      requestId,
      "approved",
      note,
    );

    // RECORD SUCCESSFUL APPROVAL

    logApprovalActivity({
      action: "status-request-approved",
      description: `Senior administrator approved the request to change ${account.name}'s account status from ${request.currentStatus} to ${request.requestedStatus}.`,
      request,

      details: {
        approvalStatus: "approved",
        newStatus: request.requestedStatus,
        reason: request.reason,
        resolution: request.resolution,
        reviewNote: note,
        accountStatusChanged: true,

        checker: {
          id: user.id,
          name: user.name,
          username: user.username,
        },
      },
    });

    return {
      success: true,
      message:
        "Request approved and account status updated.",
    };
  }

  // REJECT REQUEST

  function rejectRequest(requestId, reviewNote = "") {
    const validation = validateReview(requestId);

    if (!validation.success) {
      const request = requestsRef.current.find(
        (item) => item.id === requestId,
      );

      return approvalFailure(
        "status-request-rejected",
        validation.message,
        {
          request,
          details: {
            approvalId: requestId,
          },
        },
      );
    }

    const { request } = validation;

    const note = String(reviewNote ?? "").trim();

    if (!note) {
      return approvalFailure(
        "status-request-rejected",
        "Provide a reason for rejecting this request.",
        { request },
      );
    }

    if (note.length > 500) {
      return approvalFailure(
        "status-request-rejected",
        "Rejection reason cannot exceed 500 characters.",
        { request },
      );
    }

    recordDecision(
      requestId,
      "rejected",
      note,
    );

    // RECORD SUCCESSFUL REJECTION

    logApprovalActivity({
      action: "status-request-rejected",
      description: "Senior administrator rejected an account status change request.",
      request,

      details: {
        approvalStatus: "rejected",
        reviewNote: note,
        accountStatusChanged: false,

        checker: {
          id: user.id,
          name: user.name,
          username: user.username,
        },
      },
    });

    return {
      success: true,
      message: "Approval request rejected.",
    };
  }

  // APPROVAL COUNTS

  const pendingCount = requests.filter(
    (request) => request.status === "pending",
  ).length;

  const approvedCount = requests.filter(
    (request) => request.status === "approved",
  ).length;

  const rejectedCount = requests.filter(
    (request) => request.status === "rejected",
  ).length;

  return (
    <ApprovalsContext.Provider
      value={{
        requests,
        isChecker,
        pendingCount,
        approvedCount,
        rejectedCount,
        getPendingRequest,
        submitStatusRequest,
        approveRequest,
        rejectRequest,
      }}
    >
      {children}
    </ApprovalsContext.Provider>
  );
}

// CUSTOM APPROVALS HOOK

export function useApprovals() {
  const context = useContext(ApprovalsContext);

  if (!context) {
    throw new Error(
      "useApprovals must be used within ApprovalsProvider",
    );
  }

  return context;
}