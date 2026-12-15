import { useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";

import {
  ShieldCheck,
  Clock3,
  CheckCircle2,
  XCircle,
  ClipboardList,
  ArrowRight,
  Search,
  SearchX,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useApprovals } from "../context/ApprovalsContext";

import DashboardHeader from "./DashboardHeader";
import ConfirmationDialog from "./ConfirmationDialog";
import Dropdown from "./Dropdown";
import Toast from "./Toast";

import { delay } from "../utils/delay";
import "./AdminApprovals.css";

const STATUS_OPTIONS = [
  { value: "all", label: "All requests" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

// FORMAT REQUEST DATE

function formatRequestDate(date) {
  if (!date) return "—";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(new Date(date));
}

// GET REQUEST ACTION LABEL

function getActionLabel(request) {
  if (request.requestedStatus === "frozen") {
    return "Freeze account";
  }

  if (request.requestedStatus === "suspended") {
    return "Suspend account";
  }

  return request.currentStatus === "frozen"
    ? "Unfreeze account"
    : "Reactivate account";
}

function AdminApprovals() {
  const { user } = useAuth();

  const {
    requests,
    isChecker,
    pendingCount,
    approvedCount,
    rejectedCount,
    approveRequest,
    rejectRequest,
  } = useApprovals();

  // URL FILTERS

  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search") || "";

  const statusParam = searchParams.get("status");

  const statusFilter = STATUS_OPTIONS.some(
    (option) => option.value === statusParam,
  )
    ? statusParam
    : "pending";

  const [selectedRequest, setSelectedRequest] =
    useState(null);

  const [decision, setDecision] = useState("");
  const [reviewNote, setReviewNote] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  // UPDATE URL FILTERS

  function updateFilters(updates, replace = false) {
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous);

        Object.entries(updates).forEach(([key, value]) => {
          if (value === "" || value == null) {
            params.delete(key);
          } else {
            params.set(key, String(value));
          }
        });

        return params;
      },
      { replace },
    );
  }

  function setSearch(value) {
    updateFilters({ search: value }, true);
  }

  function setStatusFilter(value) {
    updateFilters({ status: value });
  }

  // PROTECT APPROVALS PAGE

  if (!isChecker) {
    return (
      <Navigate to="/admin/dashboard" replace />
    );
  }

  // FILTER APPROVAL REQUESTS

  const searchTerm = search.trim().toLowerCase();

  const filteredRequests = requests.filter((request) => {
    const matchesStatus =
      statusFilter === "all" ||
      request.status === statusFilter;

    const searchableValues = [
      request.id,
      request.accountName,
      request.accountNumber,
      request.maker?.name,
      getActionLabel(request),
    ];

    const matchesSearch = searchableValues.some(
      (value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(searchTerm),
    );

    return matchesStatus && matchesSearch;
  });

  // APPROVAL SUMMARY

  const summaryCards = [
    {
      id: "total",
      label: "Total requests",
      value: requests.length,
      icon: ClipboardList,
    },
    {
      id: "pending",
      label: "Pending approval",
      value: pendingCount,
      icon: Clock3,
    },
    {
      id: "approved",
      label: "Approved",
      value: approvedCount,
      icon: CheckCircle2,
    },
    {
      id: "rejected",
      label: "Rejected",
      value: rejectedCount,
      icon: XCircle,
    },
  ];

  // OPEN REVIEW CONFIRMATION

  function openReview(request, action) {
    if (
      isProcessing ||
      request.status !== "pending" ||
      request.maker.id === user.id
    ) {
      return;
    }

    setSelectedRequest(request);
    setDecision(action);
    setReviewNote("");
  }

  // CLOSE REVIEW CONFIRMATION

  function closeReview() {
    if (isProcessing) return;

    setSelectedRequest(null);
    setDecision("");
    setReviewNote("");
  }

  // CONFIRM APPROVAL OR REJECTION

  async function confirmReview() {
    if (!selectedRequest || isProcessing) return;

    if (
      decision === "reject" &&
      !reviewNote.trim()
    ) {
      return;
    }

    setIsProcessing(true);

    try {
      await delay(800);

      const result =
        decision === "approve"
          ? approveRequest(
              selectedRequest.id,
              reviewNote,
            )
          : rejectRequest(
              selectedRequest.id,
              reviewNote,
            );

      setMessage(result.message);
      setMessageType(
        result.success ? "success" : "error",
      );

      if (result.success) {
        setSelectedRequest(null);
        setDecision("");
        setReviewNote("");
      }
    } catch {
      setMessage(
        "Unable to complete the review. Please try again.",
      );

      setMessageType("error");
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <main className="admin-approvals-page">
      <DashboardHeader
        title="Approvals"
        description="Review account restriction requests and manage approval decisions."
      />

      {/* APPROVAL SUMMARY CARDS */}

      <section
        className="approval-summary-grid"
        aria-label="Approval overview"
      >
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              key={card.id}
              className={`approval-summary-card approval-summary-${card.id}`}
            >
              <div className="approval-summary-header">
                <span className="approval-summary-label">
                  {card.label}
                </span>

                <div className="approval-summary-icon">
                  <Icon size={20} aria-hidden="true" />
                </div>
              </div>

              <h2 className="approval-summary-value">
                {card.value.toLocaleString()}
              </h2>
            </article>
          );
        })}
      </section>

      {/* APPROVAL REQUESTS */}

      <section className="approval-requests-section">
        <div className="approval-requests-header">
          <div className="approval-requests-heading">
            <h2 className="section-title">
              Approval requests
            </h2>

            <p className="section-description">
              Review submitted requests before applying
              account status changes.
            </p>
          </div>

          <span className="approval-request-count">
            {filteredRequests.length}{" "}
            {filteredRequests.length === 1
              ? "request"
              : "requests"}
          </span>
        </div>

        {/* REQUEST FILTERS */}

        <div className="approval-filters">
          <div className="approval-search-wrapper">
            <Search
              size={18}
              className="approval-search-icon"
              aria-hidden="true"
            />

            <input
              type="search"
              className="form-input approval-search-input"
              placeholder="Search customer, account or administrator"
              aria-label="Search approval requests"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>

          <Dropdown
            options={STATUS_OPTIONS}
            value={statusFilter}
            onChange={setStatusFilter}
            className="approval-status-filter"
            ariaLabel="Filter approval requests"
          />
        </div>

        {/* EMPTY STATE */}

        {filteredRequests.length === 0 ? (
          <div className="approval-empty-state">
            <div className="approval-empty-icon">
              {searchTerm ? (
                <SearchX size={28} />
              ) : (
                <ClipboardList size={28} />
              )}
            </div>

            <h3 className="approval-empty-title">
              {searchTerm
                ? "No matching requests"
                : statusFilter === "pending"
                  ? "No pending requests"
                  : "No approval requests"}
            </h3>

            <p className="approval-empty-description">
              {searchTerm
                ? "Try searching for another customer or account number."
                : "Requests matching the selected status will appear here."}
            </p>
          </div>
        ) : (
          <div className="approval-requests-list">
            {filteredRequests.map((request) => {
              const isOwnRequest =
                request.maker.id === user.id;

              const canReview =
                request.status === "pending" &&
                !isOwnRequest;

              return (
                <article
                  key={request.id}
                  className="approval-request-card"
                >
                  {/* REQUEST HEADER */}

                  <div className="approval-card-header">
                    <div className="approval-card-heading">
                      <div className="approval-card-icon">
                        <ShieldCheck
                          size={22}
                          aria-hidden="true"
                        />
                      </div>

                      <div className="approval-card-title-group">
                        <h3 className="approval-card-title">
                          {getActionLabel(request)}
                        </h3>

                        <p className="approval-card-reference">
                          Ref:{" "}
                          {request.id
                            .slice(0, 8)
                            .toUpperCase()}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`approval-status-badge approval-status-${request.status}`}
                    >
                      {request.status}
                    </span>
                  </div>

                  {/* CUSTOMER INFORMATION */}

                  <div className="approval-card-details">
                    <div className="approval-detail-item">
                      <span className="approval-detail-label">
                        Customer
                      </span>

                      <span className="approval-detail-value">
                        {request.accountName}
                      </span>
                    </div>

                    <div className="approval-detail-item">
                      <span className="approval-detail-label">
                        Account number
                      </span>

                      <span className="approval-detail-value">
                        {request.accountNumber}
                      </span>
                    </div>

                    <div className="approval-detail-item">
                      <span className="approval-detail-label">
                        Requested by
                      </span>

                      <span className="approval-detail-value">
                        {request.maker.name}
                      </span>
                    </div>

                    <div className="approval-detail-item">
                      <span className="approval-detail-label">
                        Submitted
                      </span>

                      <span className="approval-detail-value">
                        {formatRequestDate(
                          request.createdAt,
                        )}
                      </span>
                    </div>
                  </div>

                  {/* PROPOSED STATUS CHANGE */}

                  <div className="approval-status-transition">
                    <span
                      className={`approval-account-status approval-account-${request.currentStatus}`}
                    >
                      {request.currentStatus}
                    </span>

                    <ArrowRight
                      size={18}
                      className="approval-transition-icon"
                      aria-label="Change to"
                    />

                    <span
                      className={`approval-account-status approval-account-${request.requestedStatus}`}
                    >
                      {request.requestedStatus}
                    </span>
                  </div>

                  {/* RESTRICTION DETAILS */}

                  {(request.reason ||
                    request.resolution) && (
                    <div className="approval-restriction-details">
                      {request.reason && (
                        <div className="approval-restriction-item">
                          <h4 className="approval-restriction-label">
                            Reason for restriction
                          </h4>

                          <p className="approval-restriction-text">
                            {request.reason}
                          </p>
                        </div>
                      )}

                      {request.resolution && (
                        <div className="approval-restriction-item">
                          <h4 className="approval-restriction-label">
                            Resolution instructions
                          </h4>

                          <p className="approval-restriction-text">
                            {request.resolution}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* COMPLETED REVIEW INFORMATION */}

                  {request.status !== "pending" && (
                    <div className="approval-review-details">
                      <div className="approval-detail-item">
                        <span className="approval-detail-label">
                          Reviewed by
                        </span>

                        <span className="approval-detail-value">
                          {request.checker?.name ||
                            "Unknown administrator"}
                        </span>
                      </div>

                      <div className="approval-detail-item">
                        <span className="approval-detail-label">
                          Reviewed on
                        </span>

                        <span className="approval-detail-value">
                          {formatRequestDate(
                            request.reviewedAt,
                          )}
                        </span>
                      </div>

                      {request.reviewNote && (
                        <div className="approval-review-note">
                          <h4 className="approval-restriction-label">
                            {request.status === "rejected"
                              ? "Rejection reason"
                              : "Review note"}
                          </h4>

                          <p className="approval-restriction-text">
                            {request.reviewNote}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* SELF-APPROVAL RESTRICTION */}

                  {request.status === "pending" &&
                    isOwnRequest && (
                      <div className="approval-self-notice">
                        <ShieldCheck
                          size={18}
                          aria-hidden="true"
                        />

                        <p className="approval-self-notice-text">
                          You submitted this request.
                          Another authorized checker
                          must review it.
                        </p>
                      </div>
                    )}

                  {/* APPROVAL ACTIONS */}

                  {canReview && (
                    <div className="approval-card-actions">
                      <button
                        type="button"
                        className="btn approval-reject-button"
                        disabled={isProcessing}
                        onClick={() =>
                          openReview(request, "reject")
                        }
                      >
                        <XCircle size={17} />
                        Reject request
                      </button>

                      <button
                        type="button"
                        className="btn btn-primary approval-approve-button"
                        disabled={isProcessing}
                        onClick={() =>
                          openReview(request, "approve")
                        }
                      >
                        <CheckCircle2 size={17} />
                        Approve request
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* REVIEW CONFIRMATION DIALOG */}

      {selectedRequest && (
        <ConfirmationDialog
          title={
            decision === "approve"
              ? "Approve this request?"
              : "Reject this request?"
          }
          description={
            decision === "approve"
              ? `Approving this request will change ${selectedRequest.accountName}'s account status to ${selectedRequest.requestedStatus} immediately.`
              : `Rejecting this request will leave ${selectedRequest.accountName}'s account status unchanged.`
          }
          confirmLabel={
            decision === "approve"
              ? "Approve request"
              : "Reject request"
          }
          variant={
            decision === "reject"
              ? "danger"
              : "default"
          }
          isProcessing={isProcessing}
          isConfirmDisabled={
            decision === "reject" &&
            !reviewNote.trim()
          }
          onConfirm={confirmReview}
          onCancel={closeReview}
        >
          <div className="restriction-request-form">
            <div className="form-group restriction-form-group">
              <label
                htmlFor="approval-review-note"
                className="form-label restriction-form-label"
              >
                {decision === "reject"
                  ? "Reason for rejection *"
                  : "Review note (optional)"}
              </label>

              <textarea
                id="approval-review-note"
                className="form-input restriction-textarea"
                placeholder={
                  decision === "reject"
                    ? "Explain why this request is being rejected..."
                    : "Add any relevant notes about your decision..."
                }
                rows={4}
                maxLength={500}
                value={reviewNote}
                required={decision === "reject"}
                disabled={isProcessing}
                onChange={(event) =>
                  setReviewNote(event.target.value)
                }
              />

              <span className="restriction-character-count">
                {reviewNote.length}/500
              </span>
            </div>
          </div>
        </ConfirmationDialog>
      )}

      {/* TOAST NOTIFICATION */}

      {message && (
        <Toast
          message={message}
          type={messageType}
          onClose={() => setMessage("")}
        />
      )}
    </main>
  );
}

export default AdminApprovals;