import { useEffect, useRef } from "react";
import { X } from "lucide-react";

import "./AuditLogDetails.css";

export default function AuditLogDetails({
  log,
  onClose,
  formatAction,
  formatAdminRole,
  formatAuditDate,
  formatCategory,
  formatDetailLabel,
  formatDetailValue,
}) {
  const dialogRef = useRef(null);

  const actor = log.actor || log.admin;

  const additionalDetails = Object.entries(
    log.details || {},
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    if (!dialog) return;

    dialog.showModal();

    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow = previousOverflow;

      previousFocus?.focus();
    };
  }, []);

  const details = [
    {
      label: "Date and time",
      value: formatAuditDate(log.timestamp),
    },
    {
      label: "Performed by",
      value: actor?.name || "Unknown actor",
    },
    {
      label: "Actor ID",
      value: actor?.id || "Not verified",
    },
    {
      label: "Role",
      value: formatAdminRole(actor?.role),
    },
    {
      label: "Category",
      value: formatCategory(log.category),
    },
    {
      label: "Target",
      value: log.target?.name || "Not specified",
    },
    {
      label: "Target reference",
      value:
        log.target?.accountNumber ||
        log.target?.id ||
        "Not specified",
    },
  ];

  return (
    <dialog
      ref={dialogRef}
      className="audit-record-modal"
      aria-labelledby="audit-record-modal-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section className="audit-record-modal-content">
        <header className="audit-record-modal-header">
          <h2
            id="audit-record-modal-title"
            className="audit-record-modal-title"
          >
            Audit Record Details
          </h2>

          <button
            type="button"
            className="audit-record-modal-close"
            aria-label="Close audit record details"
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div className="audit-record-modal-summary">
          <div className="audit-record-modal-heading">
            <span className="audit-record-modal-label">
              Activity
            </span>

            <h3 className="audit-record-modal-action">
              {formatAction(log.action)}
            </h3>
          </div>

          <span
            className={`audit-outcome audit-outcome-${log.outcome}`}
          >
            {log.outcome}
          </span>
        </div>

        <dl className="audit-record-modal-details">
          {details.map(({ label, value }) => (
            <div
              key={label}
              className="audit-record-modal-row"
            >
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        {log.description && (
          <section className="audit-record-modal-description">
            <h3 className="audit-record-modal-section-title">
              Description
            </h3>

            <p className="audit-record-modal-description-text">
              {log.description}
            </p>
          </section>
        )}

        {additionalDetails.length > 0 && (
          <section className="audit-record-modal-additional">
            <h3 className="audit-record-modal-section-title">
              Additional information
            </h3>

            <dl className="audit-record-modal-details">
              {additionalDetails.map(([key, value]) => (
                <div
                  key={key}
                  className="audit-record-modal-row"
                >
                  <dt>{formatDetailLabel(key)}</dt>

                  <dd>
                    {formatDetailValue(key, value)}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <footer className="audit-record-modal-reference">
          <span className="audit-record-modal-reference-label">
            Audit reference
          </span>

          <span className="audit-record-modal-reference-value">
            {log.id}
          </span>
        </footer>
      </section>
    </dialog>
  );
}