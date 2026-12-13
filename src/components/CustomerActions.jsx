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

  const actionLock = useRef(false);
  const navigate = useNavigate();

  const menuId = `customer-actions-${account.accountNumber}`;

  // CONFIRMATION CONFIGURATION

  const confirmationOptions = {
    frozen: {
      title: "Freeze account?",
      description: `${account.name} will still be able to log in but will not be able to perform transactions until the account is unfrozen.`,
      confirmLabel: "Freeze account",
      variant: "warning",
    },

    suspended: {
      title: "Suspend account?",
      description: `${account.name} will no longer be able to log in or perform transactions until the account is reactivated.`,
      confirmLabel: "Suspend account",
      variant: "danger",
    },

    active: {
      title:
        account.status === "frozen"
          ? "Unfreeze account?"
          : "Reactivate account?",

      description: `This will restore normal account access and transaction privileges for ${account.name}.`,

      confirmLabel:
        account.status === "frozen"
          ? "Unfreeze account"
          : "Reactivate account",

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

  // REQUEST STATUS CONFIRMATION

  function handleStatusAction(status) {
    if (actionLock.current) return;

    closeMenu();

    setPendingStatus(status);
  }

  // CANCEL STATUS UPDATE

  function cancelStatusAction() {
    if (actionLock.current) return;

    setPendingStatus(null);
  }

  // CONFIRM STATUS UPDATE

  async function confirmStatusAction() {
    if (actionLock.current || !pendingStatus) return;

    actionLock.current = true;
    setIsProcessing(true);

    try {
      await delay(800);

      await onStatusUpdate(
        account.accountNumber,
        pendingStatus
      );
    } finally {
      actionLock.current = false;
      setIsProcessing(false);
      setPendingStatus(null);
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
          onConfirm={confirmStatusAction}
          onCancel={cancelStatusAction}
        />
      )}
    </div>
  );
}

export default CustomerActions;