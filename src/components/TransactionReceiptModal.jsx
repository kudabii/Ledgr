import { useEffect, useRef } from "react";

import TransactionReceipt from "./TransactionReceipt";

function TransactionReceiptModal({ transaction, onClose }) {
  const dialogRef = useRef(null);

  // OPEN RECEIPT MODAL

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog || !transaction) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, [transaction]);

  // CLOSE WITH ESCAPE

  function handleCancel(event) {
    event.preventDefault();
    onClose();
  }

  // CLOSE WHEN CLICKING OUTSIDE

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }

  if (!transaction) return null;

  return (
    <dialog
      ref={dialogRef}
      className="transaction-receipt-modal"
      aria-label="Transaction receipt"
      onCancel={handleCancel}
      onClick={handleBackdropClick}
    >
      <div className="receipt-modal-content">
        <TransactionReceipt
          key={transaction.id}
          transaction={transaction}
          onClose={onClose}
          isHistorical
        />
      </div>
    </dialog>
  );
}

export default TransactionReceiptModal;