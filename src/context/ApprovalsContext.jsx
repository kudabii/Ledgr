import {
  createContext,
  useContext,
  useState,
  useRef,
} from "react";

import { useAuth } from "./AuthContext";
import { useAccounts } from "./AccountsContext";

import {
  loadApprovalRequests,
  saveApprovalRequests,
  createApprovalRequest,
} from "../utils/approvalStorage";

const ApprovalsContext = createContext(null);

export function ApprovalsProvider({ children }) {
  const { user } = useAuth();

  const { getAccount, updateAccountStatus } = useAccounts();

  const [requests, setRequests] = useState(
    loadApprovalRequests,
  );

  const requestsRef = useRef(requests);

  const isAdmin = user?.role === "admin";

  const isChecker =
    isAdmin && user?.adminRole === "checker";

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
    if (!isAdmin || !user.id) {
      return {
        success: false,
        message: "Unauthorized administrator",
      };
    }

    const validStatuses = [
      "active",
      "frozen",
      "suspended",
    ];

    if (!validStatuses.includes(requestedStatus)) {
      return {
        success: false,
        message: "Invalid account status",
      };
    }

    const account = getAccount(accountNumber);

    if (!account) {
      return {
        success: false,
        message: "Account not found",
      };
    }

    if (account.status === requestedStatus) {
      return {
        success: false,
        message: `Account is already ${requestedStatus}`,
      };
    }

    if (
      account.status !== "active" &&
      requestedStatus !== "active"
    ) {
      return {
        success: false,
        message: "Restore the account to active first",
      };
    }

    if (getPendingRequest(accountNumber)) {
      return {
        success: false,
        message:
          "This account already has a pending approval request.",
      };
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
      return {
        success: false,
        message:
          "Provide a restriction reason and resolution instructions.",
      };
    }

    if (reason.length > 500 || resolution.length > 500) {
      return {
        success: false,
        message:
          "Reason and resolution cannot exceed 500 characters each.",
      };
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
      return validation;
    }

    const { request } = validation;

    const note = String(reviewNote ?? "").trim();

    if (note.length > 500) {
      return {
        success: false,
        message:
          "Review notes cannot exceed 500 characters.",
      };
    }

    const account = getAccount(request.accountNumber);

    if (!account) {
      return {
        success: false,
        message: "Customer account no longer exists.",
      };
    }

    if (account.status !== request.currentStatus) {
      return {
        success: false,
        message:
          "The account status has changed since this request was submitted. Reject this request and submit a new one.",
      };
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
      return result;
    }

    recordDecision(
      requestId,
      "approved",
      note,
    );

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
      return validation;
    }

    const note = String(reviewNote ?? "").trim();

    if (!note) {
      return {
        success: false,
        message:
          "Provide a reason for rejecting this request.",
      };
    }

    if (note.length > 500) {
      return {
        success: false,
        message:
          "Rejection reason cannot exceed 500 characters.",
      };
    }

    recordDecision(
      requestId,
      "rejected",
      note,
    );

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