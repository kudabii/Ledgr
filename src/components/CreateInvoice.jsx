import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { useInvoices } from "../context/InvoicesContext";
import { formatCurrency } from "../utils/transactionUtils";
import CurrencyInput from "./CurrencyInput";

// CREATE EMPTY INVOICE ITEM

function createEmptyItem() {
  return {
    id: crypto.randomUUID(),
    description: "",
    quantity: 1,
    unitPrice: "",
  };
}

// GET CURRENT DATE

function getToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function CreateInvoice({ onClose, onSuccess }) {
  const { createInvoice } = useInvoices();

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState(() => [createEmptyItem()]);
  const [error, setError] = useState("");

  // CALCULATE ITEM TOTAL

  function getItemTotal(item) {
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unitPrice);

    if (
      !Number.isFinite(quantity) ||
      !Number.isFinite(unitPrice) ||
      quantity <= 0 ||
      unitPrice <= 0
    ) {
      return 0;
    }

    return (quantity * Math.round(unitPrice * 100)) / 100;
  }

  // CALCULATE INVOICE TOTAL

  const total = items.reduce(
    (sum, item) => sum + Math.round(getItemTotal(item) * 100),
    0,
  ) / 100;

  // ADD INVOICE ITEM

  function handleAddItem() {
    setItems((previous) => [
      ...previous,
      createEmptyItem(),
    ]);
  }

  // UPDATE INVOICE ITEM

  function handleUpdateItem(id, field, value) {
    setItems((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, [field]: value }
          : item,
      ),
    );
  }

  // REMOVE INVOICE ITEM

  function handleRemoveItem(id) {
    setItems((previous) =>
      previous.length > 1
        ? previous.filter((item) => item.id !== id)
        : previous,
    );
  }

  // SUBMIT INVOICE

  function handleSubmit(event) {
    event.preventDefault();

    setError("");

    // VALIDATE UNIT PRICES

    const invalidPrice = items.some((item) => {
      const price = Number(item.unitPrice);

      return !Number.isFinite(price) || price < 0.01;
    });

    if (invalidPrice) {
      setError("Enter a valid unit price for every invoice item.");
      return;
    }

    try {
      const result = createInvoice({
        customerName,
        customerEmail,
        dueDate,
        items,
        notes,
      });

      if (!result.success) {
        setError(result.message);
        return;
      }

      onSuccess(result.invoice);
    } catch {
      setError("Unable to save invoice. Please try again.");
    }
  }

  return (
    <section
      className="create-invoice"
      aria-labelledby="create-invoice-title"
    >
      <div className="create-invoice-header">
        <div className="create-invoice-heading">
          <h2 id="create-invoice-title">
            Create invoice
          </h2>

          <p>Prepare an invoice for your customer.</p>
        </div>

        <button
          type="button"
          className="invoice-close-button"
          aria-label="Close invoice form"
          onClick={onClose}
        >
          <X size={22} />
        </button>
      </div>

      <form
        className="create-invoice-form"
        onSubmit={handleSubmit}
      >
        {/* CUSTOMER DETAILS */}

        <section className="invoice-form-section">
          <h3 className="invoice-form-section-title">
            Customer details
          </h3>

          <div className="invoice-form-grid">
            <div className="invoice-form-field">
              <label htmlFor="invoice-customer-name">
                Customer name
              </label>

              <input
                id="invoice-customer-name"
                className="invoice-form-input"
                type="text"
                placeholder="Enter customer or company name"
                value={customerName}
                onChange={(event) =>
                  setCustomerName(event.target.value)
                }
                required
              />
            </div>

            <div className="invoice-form-field">
              <label htmlFor="invoice-customer-email">
                Email address
              </label>

              <input
                id="invoice-customer-email"
                className="invoice-form-input"
                type="email"
                placeholder="customer@example.com"
                value={customerEmail}
                onChange={(event) =>
                  setCustomerEmail(event.target.value)
                }
                required
              />
            </div>

            <div className="invoice-form-field">
              <label htmlFor="invoice-due-date">
                Due date
              </label>

              <input
                id="invoice-due-date"
                className="invoice-form-input"
                type="date"
                min={getToday()}
                value={dueDate}
                onChange={(event) =>
                  setDueDate(event.target.value)
                }
                required
              />
            </div>
          </div>
        </section>

        {/* INVOICE ITEMS */}

        <section className="invoice-form-section">
          <div className="invoice-items-header">
            <h3 className="invoice-form-section-title">
              Invoice items
            </h3>

            <span className="invoice-items-count">
              {items.length} {items.length === 1 ? "item" : "items"}
            </span>
          </div>

          <div className="invoice-items-list">
            {items.map((item, index) => (
              <div
                key={item.id}
                className="invoice-item-row"
              >
                <div className="invoice-form-field invoice-item-description">
                  <label htmlFor={`description-${item.id}`}>
                    Item {index + 1}
                  </label>

                  <input
                    id={`description-${item.id}`}
                    className="invoice-form-input"
                    type="text"
                    placeholder="Product or service"
                    value={item.description}
                    onChange={(event) =>
                      handleUpdateItem(
                        item.id,
                        "description",
                        event.target.value,
                      )
                    }
                    required
                  />
                </div>

                <div className="invoice-form-field invoice-item-quantity">
                  <label htmlFor={`quantity-${item.id}`}>
                    Quantity
                  </label>

                  <input
                    id={`quantity-${item.id}`}
                    className="invoice-form-input"
                    type="number"
                    min="1"
                    step="1"
                    value={item.quantity}
                    onChange={(event) =>
                      handleUpdateItem(
                        item.id,
                        "quantity",
                        event.target.value,
                      )
                    }
                    required
                  />
                </div>

                <div className="invoice-form-field invoice-item-price">
                  <label htmlFor={`price-${item.id}`}>
                    Unit price (₦)
                  </label>

                  <CurrencyInput
                    id={`price-${item.id}`}
                    className="invoice-form-input"
                    placeholder="0.00"
                    value={item.unitPrice}
                    onChange={(value) =>
                      handleUpdateItem(
                        item.id,
                        "unitPrice",
                        value,
                      )
                    }
                    required
                  />
                </div>

                <div className="invoice-item-total">
                  <span>Amount</span>

                  <strong>
                    {formatCurrency(getItemTotal(item))}
                  </strong>
                </div>

                <button
                  type="button"
                  className="invoice-remove-item"
                  aria-label={`Remove item ${index + 1}`}
                  disabled={items.length === 1}
                  onClick={() => handleRemoveItem(item.id)}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="invoice-add-item"
            onClick={handleAddItem}
          >
            <Plus size={18} />
            Add item
          </button>
        </section>

        {/* ADDITIONAL NOTES */}

        <section className="invoice-form-section">
          <div className="invoice-form-field">
            <label htmlFor="invoice-notes">
              Additional notes (optional)
            </label>

            <textarea
              id="invoice-notes"
              className="invoice-form-textarea"
              placeholder="Payment instructions, terms or a thank-you message..."
              rows={4}
              value={notes}
              onChange={(event) =>
                setNotes(event.target.value)
              }
            />
          </div>
        </section>

        {/* INVOICE TOTAL */}

        <div className="invoice-form-summary">
          <div className="invoice-form-subtotal">
            <span>Subtotal</span>
            <span>{formatCurrency(total)}</span>
          </div>

          <div className="invoice-form-total">
            <span>Total amount</span>
            <strong>{formatCurrency(total)}</strong>
          </div>
        </div>

        {/* ERROR MESSAGE */}

        {error && (
          <p className="feedback-error invoice-form-error" role="alert">
            {error}
          </p>
        )}

        {/* FORM ACTIONS */}

        <div className="invoice-form-actions">
          <button
            type="button"
            className="btn invoice-cancel-button"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn invoice-submit-button"
          >
            Create invoice
          </button>
        </div>
      </form>
    </section>
  );
}

export default CreateInvoice;