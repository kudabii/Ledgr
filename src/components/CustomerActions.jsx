import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

import {
  Ellipsis,
  ArrowDownLeft,
  ArrowUpRight,
  Snowflake,
  Ban,
  Unlock,
  ShieldCheck,
  Eye,
} from "lucide-react";

import { delay } from "../utils/delay";
import Loader from "./Loader";
import ConfirmationDialog from "./ConfirmationDialog";

function CustomerActions({
  account,
  onBalanceUpdate,
  onStatusUpdate,
  isDetailsPage = false,
}) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [pendingStatus, setPendingStatus] = useState(null);

  const [reason, setReason] = useState("");
  const [resolution, setResolution] = useState("");

  const actionLock = useRef(false);
  const navigate = useNavigate();

  const menuId = `customer-actions-${account.accountNumber}`;

  const requiresRestrictionDetails =
    pendingStatus === "frozen" ||
    pendingStatus === "suspended";

  const isConfirmationDisabled =
    requiresRestrictionDetails &&
    (!reason.trim() || !resolution.trim());

  // CONFIRMATION CONFIGURATION

  const confirmationOptions = {
    frozen: {
      title: "Request account freeze",
      description: `If approved, ${account.name} will still be able to log in but will not be able to perform transactions until the account is unfrozen.`,
      confirmLabel: "Submit request",
      variant: "warning",
    },

    suspended: {
      title: "Request account suspension",
      description: `If approved, ${account.name} will no longer be able to log in or perform transactions until the account is reactivated.`,
      confirmLabel: "Submit request",
      variant: "danger",
    },

    active: {
      title:
        account.status === "frozen"
          ? "Request account unfreeze"
          : "Request account reactivation",

      description: `If approved, normal account access and transaction privileges will be restored for ${account.name}.`,

      confirmLabel: "Submit request",

      variant: "default",
    },
  };

  const confirmation = confirmationOptions[pendingStatus];

  function closeMenu() {
    document.getElementById(menuId)?.hidePopover();
  }

  // VIEW CUSTOMER DETAILS

  function handleViewDetails() {
    if (actionLock.current) return;

    closeMenu();

    navigate(
      `/admin/dashboard/customers/${account.accountNumber}`
    );
  }

  // HANDLE BALANCE ACTION

  function handleBalanceAction(operation) {
    if (actionLock.current) return;

    closeMenu();

    onBalanceUpdate(account.accountNumber, operation);
  }

  // RESET RESTRICTION DETAILS

  function resetRestrictionDetails() {
    setReason("");
    setResolution("");
  }

  // REQUEST STATUS CONFIRMATION

  function handleStatusAction(status) {
    if (actionLock.current) return;

    closeMenu();

    resetRestrictionDetails();
    setPendingStatus(status);
  }

  // CANCEL STATUS UPDATE

  function cancelStatusAction() {
    if (actionLock.current) return;

    setPendingStatus(null);
    resetRestrictionDetails();
  }

  // CONFIRM STATUS REQUEST

  async function confirmStatusAction() {
    if (
      actionLock.current ||
      !pendingStatus ||
      isConfirmationDisabled
    ) {
      return;
    }

    actionLock.current = true;
    setIsProcessing(true);

    try {
      await delay(800);

      await onStatusUpdate(
        account.accountNumber,
        pendingStatus,
        {
          reason: reason.trim(),
          resolution: resolution.trim(),
        }
      );
    } finally {
      actionLock.current = false;
      setIsProcessing(false);
      setPendingStatus(null);
      resetRestrictionDetails();
    }
  }

  return (
    <div
      className={`customer-actions ${
        isProcessing ? "customer-actions-processing" : ""
      }`}
      aria-busy={isProcessing}
    >
      <button
        type="button"
        className="customer-actions-trigger"
        popoverTarget={menuId}
        disabled={isProcessing}
        aria-label={
          isProcessing
            ? `Updating ${account.name}'s account`
            : `Actions for ${account.name}`
        }
        title={isProcessing ? "Updating account..." : undefined}
      >
        {isProcessing ? (
          <Loader
            size={18}
            className="customer-action-loader"
          />
        ) : (
          <Ellipsis
            size={20}
            className="customer-actions-icon"
          />
        )}
      </button>

      <div
        id={menuId}
        popover="auto"
        className="customer-actions-menu"
      >
        {/* TABLE-ONLY ACTIONS */}

        {!isDetailsPage && (
          <>
            <button
              type="button"
              className="customer-menu-item customer-menu-view"
              disabled={isProcessing}
              onClick={handleViewDetails}
            >
              <Eye
                size={16}
                className="customer-menu-icon"
              />

              <span className="customer-menu-label">
                View details
              </span>
            </button>

            <div className="customer-menu-divider" />

            <button
              type="button"
              className="customer-menu-item"
              disabled={isProcessing}
              onClick={() => handleBalanceAction("credit")}
            >
              <ArrowDownLeft
                size={16}
                className="customer-menu-icon"
              />

              <span className="customer-menu-label">
                Credit account
              </span>
            </button>

            <button
              type="button"
              className="customer-menu-item"
              disabled={isProcessing}
              onClick={() => handleBalanceAction("debit")}
            >
              <ArrowUpRight
                size={16}
                className="customer-menu-icon"
              />

              <span className="customer-menu-label">
                Debit account
              </span>
            </button>

            <div className="customer-menu-divider" />
          </>
        )}

        {/* ACCOUNT STATUS ACTIONS */}

        {account.status === "active" && (
          <>
            <button
              type="button"
              className="customer-menu-item customer-menu-freeze"
              disabled={isProcessing}
              onClick={() => handleStatusAction("frozen")}
            >
              <Snowflake
                size={16}
                className="customer-menu-icon"
              />

              <span className="customer-menu-label">
                Freeze account
              </span>
            </button>

            <button
              type="button"
              className="customer-menu-item customer-menu-danger"
              disabled={isProcessing}
              onClick={() => handleStatusAction("suspended")}
            >
              <Ban
                size={16}
                className="customer-menu-icon"
              />

              <span className="customer-menu-label">
                Suspend account
              </span>
            </button>
          </>
        )}

        {account.status === "frozen" && (
          <button
            type="button"
            className="customer-menu-item"
            disabled={isProcessing}
            onClick={() => handleStatusAction("active")}
          >
            <Unlock
              size={16}
              className="customer-menu-icon"
            />

            <span className="customer-menu-label">
              Unfreeze account
            </span>
          </button>
        )}

        {account.status === "suspended" && (
          <button
            type="button"
            className="customer-menu-item"
            disabled={isProcessing}
            onClick={() => handleStatusAction("active")}
          >
            <ShieldCheck
              size={16}
              className="customer-menu-icon"
            />

            <span className="customer-menu-label">
              Reactivate account
            </span>
          </button>
        )}
      </div>

      {/* CONFIRMATION DIALOG */}

      {confirmation && (
        <ConfirmationDialog
          title={confirmation.title}
          description={confirmation.description}
          confirmLabel={confirmation.confirmLabel}
          variant={confirmation.variant}
          isProcessing={isProcessing}
          isConfirmDisabled={isConfirmationDisabled}
          onConfirm={confirmStatusAction}
          onCancel={cancelStatusAction}
        >
          <div className="restriction-request-form">
            {requiresRestrictionDetails && (
              <>
                <div className="form-group restriction-form-group">
                  <label
                    className="form-label restriction-form-label"
                    htmlFor="restriction-reason"
                  >
                    Reason for restriction *
                  </label>

                  <textarea
                    id="restriction-reason"
                    className="form-input restriction-textarea"
                    placeholder="Explain why this account is being restricted..."
                    value={reason}
                    maxLength={500}
                    rows={3}
                    required
                    disabled={isProcessing}
                    onChange={(event) =>
                      setReason(event.target.value)
                    }
                  />

                  <span className="restriction-character-count">
                    {reason.length}/500
                  </span>
                </div>

                <div className="form-group restriction-form-group">
                  <label
                    className="form-label restriction-form-label"
                    htmlFor="restriction-resolution"
                  >
                    Resolution instructions *
                  </label>

                  <textarea
                    id="restriction-resolution"
                    className="form-input restriction-textarea"
                    placeholder="Explain what the customer should do to resolve this restriction..."
                    value={resolution}
                    maxLength={500}
                    rows={3}
                    required
                    disabled={isProcessing}
                    onChange={(event) =>
                      setResolution(event.target.value)
                    }
                  />

                  <span className="restriction-character-count">
                    {resolution.length}/500
                  </span>
                </div>
              </>
            )}

            <div className="restriction-approval-notice">
              <ShieldCheck
                size={18}
                className="restriction-approval-icon"
                aria-hidden="true"
              />

              <p className="restriction-approval-text">
                This request requires approval from another
                authorized administrator before the account
                status can be changed.
              </p>
            </div>
          </div>
        </ConfirmationDialog>
      )}
    </div>
  );
}

export default CustomerActions;