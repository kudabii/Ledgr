import { createContext, useContext, useState, useRef } from "react";
import { useAccounts } from "./AccountsContext";
import { useAuth } from "./AuthContext";
import { useAudit } from "./AuditContext";

const InvoicesContext = createContext();

const INVOICES_KEY = "ledgr_invoices";

// LOAD SAVED INVOICES

function loadInvoices() {
  try {
    const invoices = JSON.parse(
      localStorage.getItem(INVOICES_KEY) || "[]",
    );

    return Array.isArray(invoices) ? invoices : [];
  } catch {
    return [];
  }
}

// GET CURRENT DATE IN NIGERIA

function getToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

// GET INVOICE STATUS

function getInvoiceStatus(invoice) {
  if (
    invoice.status === "pending" &&
    invoice.dueDate < getToday()
  ) {
    return "overdue";
  }

  return invoice.status;
}

export function InvoicesProvider({ children }) {
  const { getAccount } = useAccounts();
  const { user } = useAuth();
  const { logActivity } = useAudit();

  const [invoices, setInvoices] = useState(loadInvoices);
  const invoicesRef = useRef(invoices);

  // GET CURRENT BUSINESS ACCOUNT

  function getBusinessAccount() {
    if (user?.role !== "business") return null;

    const account = getAccount(user.accountNumber);

    return account?.type === "business" ? account : null;
  }

  // UPDATE INVOICES

  function updateInvoices(updatedInvoices) {
    localStorage.setItem(
      INVOICES_KEY,
      JSON.stringify(updatedInvoices),
    );

    invoicesRef.current = updatedInvoices;
    setInvoices(updatedInvoices);
  }

  // GET BUSINESS INVOICES

  function getInvoices() {
    const account = getBusinessAccount();

    if (!account) return [];

    return invoicesRef.current
      .filter(
        (invoice) =>
          invoice.accountNumber === account.accountNumber,
      )
      .map((invoice) => ({
        ...invoice,
        status: getInvoiceStatus(invoice),
      }))
      .sort(
        (a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt),
      );
  }

  // GENERATE INVOICE NUMBER

  function generateInvoiceNumber(accountNumber) {
    const accountInvoices = invoicesRef.current.filter(
      (invoice) => invoice.accountNumber === accountNumber,
    );

    const nextNumber = accountInvoices.length + 1;

    return `INV-${String(nextNumber).padStart(5, "0")}`;
  }

  // CREATE INVOICE

  function createInvoice(invoiceData) {
    const account = getBusinessAccount();

    if (!account) {
      return {
        success: false,
        message: "Business account required",
      };
    }

    if (account.status !== "active") {
      return {
        success: false,
        message: `Your account is ${account.status}`,
      };
    }

    const customerName =
      invoiceData.customerName?.trim() || "";

    const customerEmail =
      invoiceData.customerEmail?.trim().toLowerCase() || "";

    const dueDate = invoiceData.dueDate;
    const notes = invoiceData.notes?.trim() || "";

    if (customerName.length < 2) {
      return {
        success: false,
        message: "Enter a valid customer name",
      };
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      return {
        success: false,
        message: "Enter a valid customer email",
      };
    }

    if (
      typeof dueDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(dueDate) ||
      !Number.isFinite(Date.parse(dueDate)) ||
      new Date(dueDate).toISOString().slice(0, 10) !== dueDate ||
      dueDate < getToday()
    ) {
      return {
        success: false,
        message: "Select a valid due date",
      };
    }

    if (
      !Array.isArray(invoiceData.items) ||
      invoiceData.items.length === 0
    ) {
      return {
        success: false,
        message: "Add at least one invoice item",
      };
    }

    // VALIDATE INVOICE ITEMS

    const items = [];

    for (const item of invoiceData.items) {
      const description = item.description?.trim() || "";
      const quantity = Number(item.quantity);
      const unitPrice = Number(item.unitPrice);
      const unitPriceKobo = Math.round(unitPrice * 100);

      if (
        !description ||
        !Number.isSafeInteger(quantity) ||
        quantity <= 0 ||
        !Number.isFinite(unitPrice) ||
        !Number.isSafeInteger(unitPriceKobo) ||
        unitPriceKobo <= 0 ||
        Math.abs(unitPrice * 100 - unitPriceKobo) > 0.000001 ||
        !Number.isSafeInteger(quantity * unitPriceKobo)
      ) {
        return {
          success: false,
          message: "Enter valid details for all invoice items",
        };
      }

      items.push({
        id: crypto.randomUUID(),
        description,
        quantity,
        unitPrice: unitPriceKobo / 100,
        total: (quantity * unitPriceKobo) / 100,
      });
    }

    // CALCULATE INVOICE TOTAL

    const totalKobo = items.reduce(
      (sum, item) => sum + Math.round(item.total * 100),
      0,
    );

    if (!Number.isSafeInteger(totalKobo)) {
      return {
        success: false,
        message: "Invoice total exceeds the supported amount",
      };
    }

    const total = totalKobo / 100;

    // CREATE INVOICE RECORD

    const invoice = {
      id: crypto.randomUUID(),
      invoiceNumber: generateInvoiceNumber(
        account.accountNumber,
      ),
      accountNumber: account.accountNumber,
      businessName: account.name,
      customerName,
      customerEmail,
      items,
      total,
      currency: "NGN",
      notes,
      status: "pending",
      issueDate: getToday(),
      dueDate,
      createdAt: new Date().toISOString(),
      paidAt: null,
      cancelledAt: null,
    };

    updateInvoices([...invoicesRef.current, invoice]);

    return {
      success: true,
      message: "Invoice created successfully",
      invoice,
    };
  }

  // UPDATE INVOICE STATUS

  function updateInvoiceStatus(invoiceId, newStatus) {
    const account = getBusinessAccount();

    if (!account) {
      return {
        success: false,
        message: "Business account required",
      };
    }

    if (account.status !== "active") {
      return {
        success: false,
        message: `Your account is ${account.status}`,
      };
    }

    if (!["paid", "cancelled"].includes(newStatus)) {
      return {
        success: false,
        message: "Invalid invoice status",
      };
    }

    const invoice = invoicesRef.current.find(
      (item) =>
        item.id === invoiceId &&
        item.accountNumber === account.accountNumber,
    );

    if (!invoice) {
      return {
        success: false,
        message: "Invoice not found",
      };
    }

    if (["paid", "cancelled"].includes(invoice.status)) {
      return {
        success: false,
        message: `Invoice is already ${invoice.status}`,
      };
    }

    const updatedInvoice = {
      ...invoice,
      status: newStatus,
      paidAt:
        newStatus === "paid"
          ? new Date().toISOString()
          : null,
      cancelledAt:
        newStatus === "cancelled"
          ? new Date().toISOString()
          : null,
    };

    const updatedInvoices = invoicesRef.current.map(
      (item) =>
        item.id === invoiceId ? updatedInvoice : item,
    );

    updateInvoices(updatedInvoices);

    return {
      success: true,
      message: `Invoice marked as ${newStatus}`,
      invoice: updatedInvoice,
    };
  }

  // AUDIT INVOICE OPERATIONS

  function auditInvoiceOperation(operation, action) {
    return (...args) => {
      const result = operation(...args);

      if (user?.role === "business") {
        const invoice = result.invoice;

        logActivity({
          actor: user,
          action,
          category: "invoices",

          outcome: result.success
            ? "success"
            : "failed",

          description: result.success
            ? "Invoice operation completed"
            : "Invoice operation unsuccessful",

          target: invoice
            ? {
                type: "invoice",
                id: invoice.id,
                name: invoice.invoiceNumber,
              }
            : null,

          details: invoice
            ? {
                total: invoice.total,
                status: invoice.status,
              }
            : {},
        });
      }

      return result;
    };
  }

  return (
    <InvoicesContext.Provider
      value={{
        getInvoices,

        createInvoice: auditInvoiceOperation(
          createInvoice,
          "customer-invoice-create",
        ),

        updateInvoiceStatus: auditInvoiceOperation(
          updateInvoiceStatus,
          "customer-invoice-status-update",
        ),
      }}
    >
      {children}
    </InvoicesContext.Provider>
  );
}

export function useInvoices() {
  return useContext(InvoicesContext);
}