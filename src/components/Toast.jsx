import { useEffect } from "react";
import { createPortal } from "react-dom";

import "./Toast.css";

function Toast({
  message,
  type,
  onClose,
  duration = 3000,
}) {
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(onClose, duration);

    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  return createPortal(
    <div
      className="ledgr-toast-container"
      aria-live={type === "error" ? "assertive" : "polite"}
    >
      <div
        className={`toast toast-${type}`}
        role={type === "error" ? "alert" : "status"}
      >
        <span
          className="toast-icon"
          aria-hidden="true"
        >
          {type === "success" ? "✓" : "!"}
        </span>

        <p className="toast-message">
          {message}
        </p>

        <button
          className="toast-close"
          onClick={onClose}
          aria-label="Close notification"
          type="button"
        >
          ×
        </button>
      </div>
    </div>,
    document.body,
  );
}

export default Toast;