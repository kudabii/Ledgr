import { useEffect, useRef } from "react";
import { AlertTriangle, X } from "lucide-react";
import Loader from "./Loader";

function ConfirmationDialog({
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "default",
  isProcessing = false,
  isConfirmDisabled = false,
  children,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  function handleCancel(event) {
    event.preventDefault();

    if (!isProcessing) {
      onCancel();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={`confirmation-dialog confirmation-${variant}`}
      aria-labelledby="confirmation-title"
      aria-describedby="confirmation-description"
      aria-busy={isProcessing}
      onCancel={handleCancel}
    >
      <div className="confirmation-content">
        <div className="confirmation-header">
          <div className="confirmation-icon-wrapper">
            <AlertTriangle
              size={24}
              className="confirmation-icon"
            />
          </div>

          <button
            type="button"
            className="modal-close-button confirmation-close-button"
            aria-label="Close confirmation dialog"
            disabled={isProcessing}
            onClick={onCancel}
          >
            <X size={20} />
          </button>
        </div>

        <div className="confirmation-message">
          <h2
            id="confirmation-title"
            className="confirmation-title"
          >
            {title}
          </h2>

          <p
            id="confirmation-description"
            className="confirmation-description"
          >
            {description}
          </p>
        </div>

        {children && (
          <div className="confirmation-extra-content">
            {children}
          </div>
        )}

        <div className="confirmation-actions">
          <button
            type="button"
            className="btn btn-secondary confirmation-cancel-button"
            disabled={isProcessing}
            onClick={onCancel}
            autoFocus
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            className={`btn confirmation-confirm-button confirmation-button-${variant}`}
            disabled={isProcessing || isConfirmDisabled}
            onClick={onConfirm}
          >
            {isProcessing ? (
              <Loader
                size={16}
                text="Processing..."
              />
            ) : (
              confirmLabel
            )}
          </button>
        </div>
      </div>
    </dialog>
  );
}

export default ConfirmationDialog;